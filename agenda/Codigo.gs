// Agenda do portfólio do Eric Macintyre (Google Apps Script).
// Roda na conta Google dele: lê só os horários ocupados e cria o evento com
// convite e link do Google Meet. Como publicar: agenda/README.md.
// As regras abaixo são as mesmas de `booking` em src/data/profile.ts.

var REGRAS = { inicio: 9, fim: 18, minutos: 30, antecedenciaHoras: 4, dias: 60 };
var MAX_POR_DIA = 10; // convites que o site pode criar por dia
var MAX_POR_EMAIL = 2; // conversas futuras com o mesmo e-mail
var AVISAR_TAMBEM = ['oericmac@gmail.com']; // além da conta em que o script roda
var HORA = 3600000;

/** Rodar no editor depois de mudar permissões: o Google pede as que faltam. O site não chama esta função. */
function autorizar() {
  ScriptApp.requireAllScopes(ScriptApp.AuthMode.FULL);
  console.log('Tudo autorizado. E-mails restantes hoje: ' + MailApp.getRemainingDailyQuota());
}

function doGet() {
  try {
    var agora = Date.now();
    var livreAte = agora + (REGRAS.dias + 1) * 24 * HORA;
    var ocupados = buscarOcupados(agora, livreAte);
    var taken = [];
    // só devolve horários do expediente; nada de título ou detalhe de evento
    for (var i = 0; i <= REGRAS.dias; i++) {
      horariosDoDia(agora + i * 24 * HORA).forEach(function (h) {
        if (bate(h, ocupados)) taken.push(h);
      });
    }
    return responder({ ok: true, taken: taken });
  } catch (e) {
    console.error(e);
    return responder({ ok: false, reason: 'error' });
  }
}

function doPost(e) {
  var trava = LockService.getScriptLock();
  try {
    var p = JSON.parse(e.postData.contents);
    var nome = texto(p.name, 80);
    var email = texto(p.email, 120).toLowerCase();
    var mensagem = texto(p.message, 1500);
    var inicio = Number(p.slot);
    if (p.trap || !nome || !mensagem || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email) || !horarioValido(inicio)) {
      return responder({ ok: false, reason: 'error' });
    }

    trava.waitLock(15000); // dois pedidos ao mesmo tempo não pegam o mesmo horário
    var fim = inicio + REGRAS.minutos * 60000;
    if (bate(inicio, buscarOcupados(inicio, fim))) return responder({ ok: false, reason: 'taken' });

    var props = PropertiesService.getScriptProperties();
    var hoje = 'dia-' + Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyy-MM-dd');
    var feitos = Number(props.getProperty(hoje) || 0);
    if (feitos >= MAX_POR_DIA || conversasFuturas(email) >= MAX_POR_EMAIL) return responder({ ok: false, reason: 'limit' });

    var pt = p.lang === 'pt';
    var linhas = [
      [pt ? 'Nome' : 'Name', nome],
      ['E-mail', email],
      [pt ? 'Telefone' : 'Phone', texto(p.phone, 40)],
      [pt ? 'Empresa' : 'Company', texto(p.company, 120)],
      ['Site', texto(p.site, 200)],
      [pt ? 'Assunto' : 'Topic', mensagem],
    ].filter(function (l) { return l[1]; }).map(function (l) { return l[0] + ': ' + escapar(l[1]); });

    var evento = Calendar.Events.insert({
      summary: (pt ? 'Conversa: ' : 'Call: ') + nome + ' + Eric Macintyre',
      description: linhas.join('\n'),
      start: { dateTime: new Date(inicio).toISOString(), timeZone: 'America/Sao_Paulo' },
      end: { dateTime: new Date(fim).toISOString(), timeZone: 'America/Sao_Paulo' },
      attendees: [{ email: email, displayName: nome }],
      guestsCanInviteOthers: false,
      extendedProperties: { private: { portfolio: 'sim', visitante: email } },
      conferenceData: {
        createRequest: { requestId: Utilities.getUuid(), conferenceSolutionKey: { type: 'hangoutsMeet' } },
      },
      reminders: { useDefault: false, overrides: [{ method: 'popup', minutes: 60 }, { method: 'popup', minutes: 10 }] },
    }, 'primary', { conferenceDataVersion: 1, sendUpdates: 'all' });

    props.setProperty(hoje, String(feitos + 1));
    avisarEric(inicio, nome, email, texto(p.phone, 40), texto(p.company, 120), texto(p.site, 200), mensagem, evento);
    return responder({ ok: true, meet: evento.hangoutLink || undefined });
  } catch (err) {
    console.error(err);
    return responder({ ok: false, reason: 'error' });
  } finally {
    trava.releaseLock();
  }
}

/** E-mail para o Eric a cada conversa marcada. O visitante já recebe o convite do Google Agenda. */
function avisarEric(inicio, nome, email, telefone, empresa, site, mensagem, evento) {
  try {
    var quando = Utilities.formatDate(new Date(inicio), 'America/Sao_Paulo', "dd/MM/yyyy 'às' HH:mm");
    var numero = telefone.replace(/\D/g, '');
    var corpo = [
      'Nova conversa marcada pelo portfólio.',
      '',
      'Quando: ' + quando + ' (horário de São Paulo)',
      'Nome: ' + nome,
      'E-mail: ' + email,
      telefone ? 'Telefone: ' + telefone : null,
      empresa ? 'Empresa: ' + empresa : null,
      site ? 'Site: ' + site : null,
      '',
      'Assunto: ' + mensagem,
      '',
      evento.hangoutLink ? 'Meet: ' + evento.hangoutLink : null,
      numero.length >= 8 ? 'WhatsApp da pessoa: https://wa.me/' + numero : null,
      evento.htmlLink ? 'Abrir na agenda: ' + evento.htmlLink : null,
    ].filter(function (l) { return typeof l === 'string'; }).join('\n');
    MailApp.sendEmail({
      to: [Session.getEffectiveUser().getEmail()].concat(AVISAR_TAMBEM).filter(function (e, i, l) { return l.indexOf(e) === i; }).join(','),
      replyTo: email,
      name: 'Agenda do portfólio',
      subject: 'Conversa marcada: ' + nome.replace(/\s+/g, ' ') + ', ' + quando,
      body: corpo,
    });
  } catch (e) {
    console.error(e); // o evento já existe: falha no aviso não desfaz o agendamento
  }
}

/** Períodos ocupados em todas as agendas que o Eric é dono. Eventos marcados como "Livre" não contam. */
function buscarOcupados(de, ate) {
  var agendas = Calendar.CalendarList.list({ minAccessRole: 'owner' }).items || [];
  var ids = agendas.map(function (a) { return { id: a.id }; });
  if (!ids.length) ids = [{ id: 'primary' }];
  var r = Calendar.Freebusy.query({
    timeMin: new Date(de).toISOString(),
    timeMax: new Date(ate).toISOString(),
    items: ids.slice(0, 50),
  });
  var out = [];
  Object.keys(r.calendars).forEach(function (id) {
    var c = r.calendars[id];
    // sem conseguir ler uma agenda, melhor falhar do que oferecer horário ocupado
    if (c.errors && c.errors.length) throw new Error('Agenda sem leitura');
    (c.busy || []).forEach(function (b) { out.push([Date.parse(b.start), Date.parse(b.end)]); });
  });
  return out;
}

function conversasFuturas(email) {
  var r = Calendar.Events.list('primary', {
    timeMin: new Date().toISOString(),
    privateExtendedProperty: 'visitante=' + email,
    maxResults: MAX_POR_EMAIL,
  });
  return (r.items || []).length;
}

/** Feriado nacional pelo calendário da ANBIMA. Mesmas regras de src/lib/holidays.ts. */
function feriado(dia) {
  var y = dia.getUTCFullYear();
  var hoje = Date.UTC(y, dia.getUTCMonth(), dia.getUTCDate());
  var fixos = ['1-1', '4-21', '5-1', '9-7', '10-12', '11-2', '11-15', '11-20', '12-25'];
  if (fixos.indexOf(dia.getUTCMonth() + 1 + '-' + dia.getUTCDate()) >= 0) return true;
  var a = y % 19, b = Math.floor(y / 100), c = y % 100;
  var h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  var l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  var n = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
  var pascoa = Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1);
  // Carnaval (segunda e terça), Paixão de Cristo e Corpus Christi
  return [-48, -47, -2, 60].indexOf((hoje - pascoa) / (24 * HORA)) >= 0;
}

/** Horários do expediente no dia de São Paulo (-03:00) em que `ms` cai; vazio no fim de semana e em feriado. */
function horariosDoDia(ms) {
  var dia = new Date(ms - 3 * HORA);
  if (dia.getUTCDay() === 0 || dia.getUTCDay() === 6 || feriado(dia)) return [];
  var zero = Date.UTC(dia.getUTCFullYear(), dia.getUTCMonth(), dia.getUTCDate()) + 3 * HORA;
  var out = [];
  for (var m = REGRAS.inicio * 60; m + REGRAS.minutos <= REGRAS.fim * 60; m += REGRAS.minutos) out.push(zero + m * 60000);
  return out;
}

function horarioValido(ms) {
  if (!isFinite(ms)) return false;
  var agora = Date.now();
  return ms >= agora + REGRAS.antecedenciaHoras * HORA && ms <= agora + (REGRAS.dias + 1) * 24 * HORA && horariosDoDia(ms).indexOf(ms) >= 0;
}

function bate(inicio, ocupados) {
  var fim = inicio + REGRAS.minutos * 60000;
  return ocupados.some(function (o) { return inicio < o[1] && fim > o[0]; });
}

function texto(v, max) {
  return String(v == null ? '' : v).trim().slice(0, max);
}

function escapar(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function responder(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
