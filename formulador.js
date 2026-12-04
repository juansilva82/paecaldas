/* =====================================================================
   FORMULADOR Y VALIDADOR MGA · PAE Caldas
   Asistente paso a paso para que cada municipio estructure sus proyectos
   con la Metodología General Ajustada (MGA) del DNP, revise qué le falta
   para llegar a Fase III (factibilidad) y genere un preproyecto en PDF.
   Los datos se guardan dentro del reporte del municipio (rep.formulador).
   Usa las utilidades globales del script principal: $, $$, esc, num, fmt, money,
   W, touch, LINEA, EJES, MUNI, L, SES, nextId, renderSteps, renderWS.
   ===================================================================== */
"use strict";

const FX_SECTORES = ["Agricultura y desarrollo rural","Ambiente y desarrollo sostenible","Ciencia, tecnología e innovación","Comercio, industria y turismo","Cultura","Deporte y recreación","Educación","Gobierno territorial","Inclusión social y reconciliación","Justicia y del derecho","Minas y energía","Salud y protección social","Tecnologías de la información y las comunicaciones","Trabajo","Transporte","Vivienda, ciudad y territorio"];
const FX_TIPO = ["Reconstrucción o reposición","Reforzamiento o rehabilitación","Construcción nueva o reubicación","Dotación y equipamiento","Mitigación del riesgo","Servicios y fortalecimiento"];
const FX_ZONA = ["Urbana","Rural","Urbana y rural"];
const FX_PROB = ["Baja","Media","Alta"];
const FX_TRIESGO = ["Técnico","Financiero","Ambiental","Predial o legal","Social","Climático o de amenaza natural"];
const FX_FTE = ["Fondo Milagro","SGR","Subcuenta SISMO 2026","Obras por impuestos","Recursos propios municipales","Departamento","Cooperación internacional","Sector privado","Otra"];
const FX_EST = ["Sí","En trámite","No","No aplica"];

/* Módulos de la MGA. req: cuenta para el porcentaje de formulación. ej: ejemplo guía. */
const FX_PASOS = [
 { t: "Punto de partida", m: "Datos básicos", d: "Vincule el proyecto a una intervención de su PAE para heredar la línea, la población y el costo. El nombre del proyecto en la MGA sigue la fórmula: proceso + objeto + localización.",
   f: [
    { k: "intervencion", l: "Intervención del PAE que desarrolla", type: "int", req: 1, cls: "two" },
    { k: "nombre", l: "Nombre del proyecto", req: 1, cls: "full", hint: "Proceso (qué se hace) + objeto (sobre qué) + localización (dónde).", ej: "Reconstrucción de la sede educativa La Palma de la Institución Educativa San José en la vereda La Palma del municipio de Pensilvania" },
    { k: "sector", l: "Sector de la MGA", type: "sel", o: FX_SECTORES, req: 1 },
    { k: "tipo", l: "Tipo de intervención", type: "sel", o: FX_TIPO, req: 1 },
    { k: "responsable", l: "Formulador o dependencia responsable", req: 1 } ] },
 { t: "Problema", m: "Módulo de identificación", d: "El problema es una situación negativa que afecta a una población, no la falta de una solución. Escriba «Deficiente acceso a la educación…», no «Falta construir la escuela».",
   f: [
    { k: "problema", l: "Problema central", type: "ta", req: 1, cls: "full", ej: "Deficientes condiciones de acceso a la educación básica de 230 estudiantes de la vereda La Palma por el colapso de su sede educativa tras el sismo de agosto de 2026." },
    { k: "magnitud", l: "Magnitud actual del problema (indicador y valor)", req: 1, cls: "full", hint: "Un dato verificable, con su fuente.", ej: "230 estudiantes sin aulas propias (EDAN, agosto de 2026); 6 aulas inhabitables." },
    { k: "causas", l: "Causas directas e indirectas", type: "ta", req: 1, cls: "two", hint: "Una por línea. Cada causa directa se volverá un objetivo específico.", ej: "Daño estructural de la sede por el sismo\nVulnerabilidad sísmica de la construcción original\nAusencia de espacios provisionales adecuados" },
    { k: "efectos", l: "Efectos directos e indirectos", type: "ta", req: 1, hint: "Uno por línea.", ej: "Riesgo de deserción escolar\nHacinamiento en sedes vecinas\nDesplazamiento de familias" } ] },
 { t: "Participantes y población", m: "Módulo de identificación", d: "Quiénes intervienen, quiénes sufren el problema y a quiénes atenderá el proyecto.",
   f: [
    { k: "actores", l: "Participantes y su papel", type: "ta", req: 1, cls: "full", hint: "Uno por línea: actor — papel o aporte.", ej: "Alcaldía de Pensilvania — formula, aporta predio y cofinancia\nGobernación de Caldas — asistencia técnica y cofinanciación\nComunidad educativa — veeduría y uso" },
    { k: "pobAfectada", l: "Población afectada", type: "num", req: 1 },
    { k: "pobObjetivo", l: "Población objetivo", type: "num", req: 1, hint: "La que efectivamente atenderá el proyecto." },
    { k: "fuentePob", l: "Fuente del dato de población", req: 1, ej: "EDAN · SIMAT 2026" },
    { k: "localizacion", l: "Localización (vereda, barrio o sector)", req: 1, cls: "two", ej: "Vereda La Palma, corregimiento de Pueblo Nuevo" },
    { k: "zona", l: "Zona", type: "sel", o: FX_ZONA, req: 1 },
    { k: "coordenadas", l: "Coordenadas (opcional)", hint: "Latitud, longitud" } ] },
 { t: "Objetivos", m: "Módulo de identificación", d: "El objetivo general es el problema en positivo. Cada objetivo específico responde a una causa directa.",
   f: [
    { k: "objGeneral", l: "Objetivo general", type: "ta", req: 1, cls: "full", sug: "problema", ej: "Mejorar las condiciones de acceso a la educación básica de los estudiantes de la vereda La Palma." },
    { k: "objEspecificos", l: "Objetivos específicos", type: "ta", req: 1, cls: "full", hint: "Uno por línea, en el mismo orden que las causas directas.", sug: "causas", ej: "Reconstruir la infraestructura de la sede con norma sismorresistente NSR-10\nDotar la sede con mobiliario y equipos" },
    { k: "indicadorObj", l: "Indicador del objetivo general", req: 1, cls: "two", ej: "Estudiantes con acceso a aulas en condiciones seguras" },
    { k: "metaObj", l: "Meta", type: "num", req: 1 } ] },
 { t: "Alternativas", m: "Módulo de identificación", d: "La MGA pide comparar al menos dos formas de resolver el problema y justificar la elegida.",
   f: [
    { k: "alternativa", l: "Alternativa seleccionada", req: 1, cls: "full", ej: "Reconstrucción en el mismo predio con diseño sismorresistente" },
    { k: "otrasAlt", l: "Otras alternativas evaluadas", type: "ta", req: 1, cls: "two", hint: "Una por línea.", ej: "Reubicación en predio nuevo\nAulas modulares permanentes" },
    { k: "justAlt", l: "Por qué se eligió", type: "ta", req: 1, ej: "Menor costo, predio propio sin amenaza alta y menor tiempo de ejecución." } ] },
 { t: "Necesidad y análisis técnico", m: "Módulo de preparación", d: "Cuánto se necesita del bien o servicio (demanda), cuánto hay hoy (oferta) y cómo se resolverá técnicamente.",
   f: [
    { k: "bien", l: "Bien o servicio", req: 1, ej: "Aulas escolares (m²)" },
    { k: "demanda", l: "Demanda", type: "num", req: 1 },
    { k: "oferta", l: "Oferta actual", type: "num", req: 1, hint: "Con el déficit = demanda − oferta." },
    { k: "descTecnica", l: "Descripción técnica de la alternativa", type: "ta", req: 1, cls: "full", ej: "Edificación de un piso, 420 m², estructura en concreto reforzado NSR-10, seis aulas, batería sanitaria y cubierta liviana." },
    { k: "duracion", l: "Duración de la ejecución (meses)", type: "num", req: 1 },
    { k: "inicio", l: "Año de inicio", type: "num", req: 1 },
    { k: "sostenibilidad", l: "Operación y mantenimiento: quién lo sostiene y con qué recursos", type: "ta", req: 1, cls: "full", ej: "Secretaría de Educación municipal con recursos del SGP; mantenimiento preventivo anual." } ] },
 { t: "Cadena de valor", m: "Módulo de preparación", d: "Cada objetivo específico produce uno o más productos (del Catálogo de Productos del DNP) que se logran con actividades costeadas. La suma es el costo del proyecto.",
   f: [{ k: "productos", type: "prod", req: 1 }] },
 { t: "Riesgos", m: "Módulo de preparación", d: "Qué podría impedir el proyecto y cómo se mitiga. Incluya el riesgo de amenaza natural.",
   f: [{ k: "riesgos", type: "risk", req: 1 }] },
 { t: "Financiación", m: "Módulo de programación", d: "Fuentes que financiarán el costo total. Marque como confirmado solo lo que tenga soporte (CDP, convenio o acto de asignación).",
   f: [{ k: "fuentes", type: "fin", req: 1 }] },
 { t: "Requisitos Fase III", m: "Validador de madurez", d: "Lo que exige una fase de factibilidad antes de presentar el proyecto a una fuente de financiación. Los marcados con ★ son indispensables.",
   f: [{ k: "chk", type: "chk" }] },
 { t: "Resultado", m: "Preproyecto", d: "", f: [] }
];

const FX_CHK = [
 ["estudios", "Estudios y diseños técnicos definitivos, firmados por profesional idóneo", 1, 0],
 ["apu", "Presupuesto detallado con análisis de precios unitarios (APU)", 1, 0],
 ["especificaciones", "Especificaciones técnicas, planos y cronograma de obra", 0, 0],
 ["predio", "Predio disponible o con titularidad a favor de la entidad", 1, 1],
 ["licencias", "Licencias y permisos (construcción, ambientales, ocupación de cauce)", 1, 1],
 ["riesgo", "Concepto de amenaza y riesgo: no está en zona de riesgo no mitigable", 1, 0],
 ["sectorial", "Concepto técnico favorable del sector o entidad competente", 0, 1],
 ["soporte", "Soporte del daño (EDAN, acta o informe técnico)", 0, 1],
 ["plan", "Certificado de coherencia con el Plan de Desarrollo y el PAE", 0, 0],
 ["doble", "Certificación de no doble financiación", 0, 0],
 ["cofin", "CDP o cartas de cofinanciación de los recursos confirmados", 0, 1],
 ["om", "Compromiso de operación y mantenimiento", 0, 0]
]; // [clave, texto, indispensable, admite «No aplica»]

/* ---------- cálculo ---------- */
const fxCosto = p => (p.productos || []).reduce((a, x) => a + num(x.costo), 0);
const fxConf = p => (p.fuentes || []).filter(x => x.conf).reduce((a, x) => a + num(x.v), 0);
const fxFin = p => (p.fuentes || []).reduce((a, x) => a + num(x.v), 0);
function fxLleno(p, f) {
  if (f.type === "prod") return (p.productos || []).some(x => x.p && num(x.costo) && num(x.c));
  if (f.type === "risk") return (p.riesgos || []).some(x => x.desc && x.mit);
  if (f.type === "fin") return (p.fuentes || []).some(x => x.f && num(x.v));
  if (f.type === "chk") return true;
  return String(p[f.k] ?? "").trim() !== "";
}
function fxEval(p) {
  const req = FX_PASOS.flatMap(s => s.f.filter(f => f.req));
  const ok = req.filter(f => fxLleno(p, f)).length, pct = req.length ? ok / req.length : 0;
  const C = p.chk || {}, crit = FX_CHK.filter(c => c[2]);
  const critOk = crit.filter(c => C[c[0]] === "Sí" || (c[3] && C[c[0]] === "No aplica")).length;
  const critAv = crit.filter(c => C[c[0]] === "Sí" || C[c[0]] === "En trámite" || (c[3] && C[c[0]] === "No aplica")).length;
  const costo = fxCosto(p), fin = fxFin(p);
  const faltan = [];
  FX_PASOS.forEach((s, i) => s.f.forEach(f => { if (f.req && !fxLleno(p, f)) faltan.push([i, f.l || s.t]); }));
  const pend = FX_CHK.filter(c => !(C[c[0]] === "Sí" || (c[3] && C[c[0]] === "No aplica")));
  let nivel, etapa;
  if (pct >= 0.9 && critOk === crit.length) { nivel = "verde"; etapa = "Factibilidad y diseños"; }
  else if (pct >= 0.6 && critAv >= 3) { nivel = "amarillo"; etapa = "Prefactibilidad"; }
  else { nivel = "rojo"; etapa = pct >= 0.4 ? "Perfil" : "Idea"; }
  const alertas = [];
  if (costo && fin && Math.abs(fin - costo) > 1) alertas.push(`Las fuentes suman ${money(fin)} y el costo de la cadena de valor es ${money(costo)}: deben coincidir.`);
  if (fxConf(p) > costo && costo) alertas.push("Los recursos confirmados superan el costo del proyecto.");
  if (num(p.pobObjetivo) > num(p.pobAfectada) && num(p.pobAfectada)) alertas.push("La población objetivo no puede ser mayor que la afectada.");
  const nc = String(p.causas || "").split("\n").filter(s => s.trim()).length, no = String(p.objEspecificos || "").split("\n").filter(s => s.trim()).length;
  if (nc && no && no > nc) alertas.push("Hay más objetivos específicos que causas: cada objetivo debe responder a una causa.");
  if (/^(falta|no hay|no existe|carencia de un|construir|hacer)/i.test(String(p.problema || "").trim())) alertas.push("El problema parece redactado como falta de una solución. Descríbalo como la situación negativa que vive la población.");
  return { pct, critOk, critN: crit.length, nivel, etapa, costo, fin, conf: fxConf(p), faltan, pend, alertas };
}
function fxFuentes(p) {
  const s = p.sector || "", R = [];
  R.push(["Fondo Milagro", "Proyectos de reconstrucción por el sismo de 2026 incluidos en el PAE."]);
  if (/Educación|Salud|Transporte|Minas|Vivienda|Agricultura|Tecnologías|Deporte|Cultura/.test(s)) R.push(["Obras por impuestos (OxI-R)", "Empresas pagan parte de su impuesto ejecutando el proyecto; suele usarse en educación, salud, agua, energía, vías y equipamientos."]);
  R.push(["SGR", "Asignaciones directas del municipio o inversión regional; exige proyecto en Fase III y viabilidad del sector."]);
  if (/Ciencia/.test(s)) R.push(["SGR · Asignación para CTeI", "Convocatorias de MinCiencias; ideal en alianza con universidades o el CODECTI."]);
  if (/Vivienda/.test(s)) R.push(["Programas nacionales de vivienda", "Ministerio de Vivienda y bolsas de reconstrucción del Gobierno nacional."]);
  if (/Cultura|Ambiente|Inclusión|Agricultura/.test(s)) R.push(["Cooperación internacional", "Agencias y embajadas con líneas de patrimonio, medio ambiente, inclusión o desarrollo rural."]);
  return R.slice(0, 4);
}

/* ---------- estado ---------- */
let FXsel = null; // índice del preproyecto abierto
const fxList = () => (W.rep.formulador = Array.isArray(W.rep.formulador) ? W.rep.formulador : []);
function fxNuevo() {
  const L2 = fxList();
  const p = { id: nextId(L2, "F"), paso: 0, creado: new Date().toISOString(), productos: [{}], riesgos: [{ tipo: "Climático o de amenaza natural" }], fuentes: [{}], chk: {} };
  L2.push(p); FXsel = L2.length - 1; touch(); fxBackup(); stepForm();
}
function fxTouch(p) { p.actualizado = new Date().toISOString(); touch(); fxBackup(); }
/* Copia local del formulador: protege el trabajo si el servidor aún no tiene la versión que lo guarda. */
function fxBackup() { lsSet("pae.fx." + W.dane, W.rep.formulador); }
const fxServidorViejo = () => { const r = (W.data && W.data.reporte) || {}; return Object.keys(r).length > 0 && !("formulador" in r); };

/* ---------- vista principal ---------- */
function stepForm() {
  fxList();
  if (!W.rep.formulador.length) { const bk = lsGet("pae.fx." + W.dane); if (Array.isArray(bk) && bk.length) { W.rep.formulador = bk; touch(); } }
  const B = $("#wsBody");
  if (FXsel == null || !W.rep.formulador[FXsel]) { FXsel = null; fxLista(B); } else fxEditor(B, W.rep.formulador[FXsel]);
  fxBind(B);
}
const FX_NIV = { verde: ["ok", "Fase III"], amarillo: ["mid", "Prefactibilidad"], rojo: ["low", "Perfil o idea"] };
function fxLista(B) {
  const L2 = W.rep.formulador;
  B.innerHTML = `<div class="listhead"><h2>Formulador MGA</h2><span class="muted">${L2.length} preproyecto(s)</span><button class="btn gold small" type="button" data-fx="nuevo">+ Formular un proyecto</button></div>
   <p class="muted">Un asistente que lo lleva, pregunta por pregunta, por los módulos de la Metodología General Ajustada (MGA) del DNP. Al final valida qué tan cerca está el proyecto de la Fase III, le dice qué le falta y genera un preproyecto en PDF listo para pasar a la MGA Web y para llevar a la Cartera de proyectos.</p>
   <div class="fx-how">${[["1", "Elija una intervención de su PAE"], ["2", "Responda 10 pasos guiados con ejemplos"], ["3", "Revise el semáforo de madurez y lo que falta"], ["4", "Descargue el preproyecto y llévelo a la Cartera"]].map(x => `<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join("")}</div>
   ${!W.rep.intervenciones.length ? '<div class="note">Registre primero sus intervenciones en el paso 3: cada proyecto desarrolla una intervención del PAE.</div>' : ""}
   ${fxServidorViejo() ? '<div class="note"><b class="t">Aviso técnico</b>La base de datos todavía no conserva el formulador. Su trabajo queda guardado en este navegador mientras la Gobernación actualiza el código del servidor; después se sincroniza solo.</div>' : ""}
   <div class="fx-cards">${L2.length ? L2.map((p, i) => { const e = fxEval(p), n = FX_NIV[e.nivel]; return `<article class="fx-card"><header><span class="code">${esc(p.id)}</span><span class="fx-sem ${n[0]}">${n[1]}</span></header><h3>${esc(p.nombre || "(sin nombre)")}</h3><p class="muted">${esc([p.intervencion && ("→ " + p.intervencion), p.sector, e.costo ? money(e.costo) : ""].filter(Boolean).join(" · "))}</p><div class="fx-pbar" title="Formulación MGA"><i style="width:${Math.round(e.pct * 100)}%"></i></div><small class="muted">Formulación ${Math.round(e.pct * 100)} % · requisitos indispensables ${e.critOk} de ${e.critN}${p.proyecto ? " · en la Cartera como " + esc(p.proyecto) : ""}</small><div class="fx-acts"><button class="btn small" type="button" data-fx="abrir" data-i="${i}">Continuar</button><button class="btn ghost small" type="button" data-fx="pdf" data-i="${i}">PDF</button><button class="btn danger xs" type="button" data-fx="borrar" data-i="${i}">Eliminar</button></div></article>`; }).join("") : `<div class="empty">Aún no ha formulado proyectos.<button class="btn gold small" type="button" data-fx="nuevo">+ Formular un proyecto</button></div>`}</div>
   <div class="note info"><b class="t">Qué hace y qué no hace</b>El formulador ordena la información y verifica su coherencia con la MGA. No reemplaza los estudios y diseños que firma un profesional idóneo ni el registro en la MGA Web del DNP, pero deja el proyecto estructurado para ambos.</div>`;
}
function fxEditor(B, p) {
  const s = FX_PASOS[p.paso] || FX_PASOS[0], e = fxEval(p), n = FX_NIV[e.nivel];
  const nav = FX_PASOS.map((x, i) => { const done = x.f.length && x.f.filter(f => f.req).every(f => fxLleno(p, f)); return `<button type="button" data-fx="paso" data-i="${i}"${i === p.paso ? ' aria-current="step"' : ""} class="${done ? "done" : ""}"><i>${done ? "✓" : i + 1}</i><span>${esc(x.t)}</span></button>`; }).join("");
  B.innerHTML = `<div class="listhead fx-lh"><button class="btn ghost small" type="button" data-fx="volver">← Mis preproyectos</button><h2 style="flex:1">${esc(p.id)} · ${esc(p.nombre || "Nuevo proyecto")}</h2><span class="fx-sem ${n[0]}">${n[1]}</span></div>
   <div class="fx-wrap"><nav class="fx-nav" aria-label="Pasos de la MGA">${nav}<div class="fx-side"><div class="fx-pbar"><i style="width:${Math.round(e.pct * 100)}%"></i></div><small>Formulación ${Math.round(e.pct * 100)} %</small><small>Indispensables Fase III: ${e.critOk} de ${e.critN}</small>${e.costo ? `<small>Costo: <b>${money(e.costo)}</b></small>` : ""}</div></nav>
   <div class="fx-main" data-fxp="${FXsel}"><span class="eyebrow">Paso ${p.paso + 1} de ${FX_PASOS.length} · ${esc(s.m)}</span><h3 class="fx-h">${esc(s.t)}</h3>${s.d ? `<p class="muted">${esc(s.d)}</p>` : ""}
    ${p.paso === FX_PASOS.length - 1 ? fxResultado(p, e) : `<div class="fields">${s.f.map(f => fxCampo(f, p)).join("")}</div>`}
    <div class="fx-foot">${p.paso ? `<button class="btn ghost" type="button" data-fx="paso" data-i="${p.paso - 1}">← Anterior</button>` : "<span></span>"}${p.paso < FX_PASOS.length - 1 ? `<button class="btn" type="button" data-fx="paso" data-i="${p.paso + 1}">Siguiente: ${esc(FX_PASOS[p.paso + 1].t.toLowerCase())} →</button>` : ""}</div>
   </div></div>`;
}
function fxCampo(f, p) {
  const v = p[f.k] ?? "", id = "fx_" + f.k, lab = `<span>${esc(f.l || "")}${f.req ? ' <span class="req">*</span>' : ""}</span>`;
  const miss = f.req && !fxLleno(p, f) ? " miss" : "";
  const hint = (f.hint ? `<small>${esc(f.hint)}</small>` : "") + (f.ej ? `<small class="fx-ej"><b>Ejemplo:</b> ${esc(f.ej).replace(/\n/g, " · ")}</small>` : "");
  const sug = f.sug && !String(v).trim() && String(p[f.sug] || "").trim() ? `<button type="button" class="linkbtn" data-fx="sug" data-k="${f.k}">Proponer a partir de ${f.sug === "problema" ? "el problema" : "las causas"}</button>` : "";
  if (f.type === "int") {
    const I = W.rep.intervenciones;
    return `<label class="f ${f.cls || ""}" for="${id}">${lab}<select id="${id}" data-ff="${f.k}" class="${miss}"><option value="">Seleccione…</option>${I.map(x => `<option value="${esc(x.id)}"${x.id === v ? " selected" : ""}>${esc(x.id)} · ${esc(x.linea || "")} · ${esc((x.nombre || "(sin nombre)").slice(0, 80))}</option>`).join("")}</select>${v && LINEA[(I.find(x => x.id === v) || {}).linea] ? `<small>Línea ${esc((I.find(x => x.id === v) || {}).linea)} · ${esc(LINEA[(I.find(x => x.id === v) || {}).linea].nombre)}</small>` : ""}</label>`;
  }
  if (f.type === "sel") return `<label class="f ${f.cls || ""}" for="${id}">${lab}<select id="${id}" data-ff="${f.k}" class="${miss}"><option value="">Seleccione…</option>${f.o.map(o => `<option${o === v ? " selected" : ""}>${esc(o)}</option>`).join("")}</select>${hint}</label>`;
  if (f.type === "ta") return `<label class="f ${f.cls || ""}" for="${id}">${lab}<textarea id="${id}" data-ff="${f.k}" class="${miss}" rows="4">${esc(v)}</textarea>${hint}${sug}</label>`;
  if (f.type === "num") return `<label class="f ${f.cls || ""}" for="${id}">${lab}<input type="number" min="0" step="1" id="${id}" data-ff="${f.k}" class="${miss}" value="${esc(v)}">${hint}</label>`;
  if (f.type === "prod") return fxTabla(p, "productos", [["p", "Producto (Catálogo DNP)", "Sede educativa reconstruida"], ["obj", "Objetivo específico", "1"], ["u", "Unidad", "m²"], ["c", "Cantidad", "", "num"], ["act", "Actividades principales", "Estudios, obra, interventoría"], ["costo", "Costo (pesos)", "", "money"]], "producto", `<p class="fx-tot">Costo total del proyecto: <b>${money(fxCosto(p))}</b></p>`);
  if (f.type === "risk") return fxTabla(p, "riesgos", [["tipo", "Tipo", "", "sel", FX_TRIESGO], ["desc", "Riesgo", "Lluvias retrasan la obra"], ["prob", "Probabilidad", "", "sel", FX_PROB], ["imp", "Impacto", "", "sel", FX_PROB], ["mit", "Medida de mitigación", "Cronograma con holgura en temporada invernal"]], "riesgo", "");
  if (f.type === "fin") { const c = fxCosto(p), t = fxFin(p); return fxTabla(p, "fuentes", [["f", "Fuente", "", "sel", FX_FTE], ["ent", "Entidad o detalle", "Alcaldía de Pensilvania"], ["v", "Valor (pesos)", "", "money"], ["conf", "Confirmado", "", "chk"]], "fuente", `<p class="fx-tot">Fuentes: <b>${money(t)}</b> · confirmado <b>${money(fxConf(p))}</b> · costo de la cadena de valor <b>${money(c)}</b>${c && t !== c ? ` <span class="tag warn">${t < c ? "Faltan " + money(c - t) : "Sobran " + money(t - c)}</span>` : c ? ' <span class="tag">Cuadra</span>' : ""}</p>`); }
  if (f.type === "chk") { const C = p.chk || {}; return `<div class="full fx-chk">${FX_CHK.map(([k, t, crit, na]) => `<div class="fx-ck ${C[k] === "Sí" || (na && C[k] === "No aplica") ? "ok" : C[k] === "En trámite" ? "mid" : ""}"><span>${crit ? "★ " : ""}${esc(t)}</span><div role="group" aria-label="${esc(t)}">${FX_EST.filter(o => o !== "No aplica" || na).map(o => `<button type="button" data-fx="ck" data-k="${k}" data-v="${o}" aria-pressed="${C[k] === o}">${o}</button>`).join("")}</div></div>`).join("")}</div>`; }
  return `<label class="f ${f.cls || ""}" for="${id}">${lab}<input type="text" id="${id}" data-ff="${f.k}" class="${miss}" value="${esc(v)}">${hint}</label>`;
}
function fxTabla(p, key, cols, nom, foot) {
  const rows = p[key] = Array.isArray(p[key]) && p[key].length ? p[key] : [{}];
  return `<div class="full"><div class="fx-rows">${rows.map((r, i) => `<div class="fx-row" data-row="${key}:${i}">${cols.map(([k, l, ph, t, o]) => {
    if (t === "sel") return `<label class="f"><span>${l}</span><select data-fr="${k}"><option value="">Seleccione…</option>${o.map(x => `<option${x === r[k] ? " selected" : ""}>${esc(x)}</option>`).join("")}</select></label>`;
    if (t === "chk") return `<label class="chk" style="align-self:end;padding-bottom:8px"><input type="checkbox" data-fr="${k}"${r[k] ? " checked" : ""}><span>${l}</span></label>`;
    if (t === "money") return `<label class="f"><span>${l}</span><input type="text" inputmode="numeric" data-fr="${k}" data-money value="${r[k] !== undefined && r[k] !== "" ? fmt(num(r[k])) : ""}" placeholder="0"></label>`;
    if (t === "num") return `<label class="f"><span>${l}</span><input type="number" min="0" data-fr="${k}" value="${esc(r[k] ?? "")}"></label>`;
    return `<label class="f${k === "act" || k === "desc" || k === "mit" || k === "p" ? " w" : ""}"><span>${l}</span><input type="text" data-fr="${k}" value="${esc(r[k] ?? "")}" placeholder="${esc(ph || "")}"></label>`;
  }).join("")}<button type="button" class="btn danger xs" data-fx="delrow" data-k="${key}" data-i="${i}" aria-label="Quitar ${nom}">×</button></div>`).join("")}</div>
  <button type="button" class="btn ghost small" data-fx="addrow" data-k="${key}">+ Agregar ${nom}</button>${foot}</div>`;
}
function fxResultado(p, e) {
  const n = FX_NIV[e.nivel], F = fxFuentes(p);
  const msg = { verde: "El proyecto reúne la formulación MGA y los requisitos indispensables de Fase III. Puede llevarse a la Cartera como «Factibilidad y diseños» y aparecerá en la pestaña pública Proyectos Fase III.", amarillo: "El proyecto está bien encaminado. Complete los requisitos pendientes para llevarlo a Fase III; mientras tanto puede registrarse en la Cartera como prefactibilidad.", rojo: "El proyecto está en etapa temprana. Complete la formulación y priorice los estudios y diseños: sin ellos no puede presentarse a ninguna fuente." }[e.nivel];
  return `<div class="fx-res ${n[0]}"><div class="fx-big"><b>${Math.round(e.pct * 100)} %</b><span>formulación MGA</span></div><div class="fx-big"><b>${e.critOk}/${e.critN}</b><span>requisitos indispensables</span></div><div class="fx-big"><b>${e.costo ? moneyM(e.costo) : "—"}</b><span>costo total · ${moneyM(e.conf)} confirmado</span></div><div class="fx-verd"><span class="fx-sem ${n[0]}">${n[1]}</span><p>${msg}</p><small>Etapa sugerida para la Cartera: <b>${esc(e.etapa)}</b></small></div></div>
   ${e.alertas.length ? `<div class="note crit"><b class="t">Revise la coherencia</b><ul>${e.alertas.map(a => `<li>${esc(a)}</li>`).join("")}</ul></div>` : ""}
   <div class="grid2" style="margin-top:14px"><div class="card"><h3>Lo que falta en la formulación</h3>${e.faltan.length ? `<ul class="fx-falt">${e.faltan.map(([i, t]) => `<li><button type="button" class="linkbtn" data-fx="paso" data-i="${i}">${esc(FX_PASOS[i].t)}</button> · ${esc(t)}</li>`).join("")}</ul>` : '<p class="muted">Formulación completa.</p>'}</div>
   <div class="card"><h3>Requisitos de Fase III pendientes</h3>${e.pend.length ? `<ul class="fx-falt">${e.pend.map(c => `<li>${c[2] ? "★ " : ""}${esc(c[1])}${(p.chk || {})[c[0]] ? ` <span class="tag${(p.chk || {})[c[0]] === "En trámite" ? " warn" : ""}">${esc(p.chk[c[0]])}</span>` : ' <span class="tag">Sin responder</span>'}</li>`).join("")}</ul>` : '<p class="muted">Todos los requisitos están cumplidos.</p>'}</div></div>
   <div class="card" style="margin-top:14px"><h3>Fuentes que suelen encajar</h3><p class="sub">Orientativo: la elegibilidad la define cada fuente.</p><div class="fx-fte">${F.map(x => `<div><b>${esc(x[0])}</b><span>${esc(x[1])}</span></div>`).join("")}</div></div>
   <div class="fx-out"><button class="btn" type="button" data-fx="pdf" data-i="${FXsel}">Descargar preproyecto (PDF)</button><button class="btn green" type="button" data-fx="cartera"${!p.intervencion || !p.nombre ? " disabled" : ""}>${p.proyecto ? "Actualizar " + esc(p.proyecto) + " en la Cartera" : "Llevar a la Cartera de proyectos"}</button></div>
   <p class="muted" style="font-size:13px">Al llevarlo a la Cartera se crea o actualiza la ficha del proyecto en el paso 4 con la etapa sugerida, el costo, los recursos confirmados y el estado de estudios, predio y presupuesto. Si la etapa es «Factibilidad y diseños», el proyecto se publica en Proyectos Fase III.</p>`;
}

/* ---------- eventos ---------- */
function fxBind(B) {
  if (B.dataset.fxb) return; B.dataset.fxb = "1";
  B.addEventListener("input", e => {
    const el = e.target, box = el.closest("[data-fxp]"); if (!box) return;
    const p = W.rep.formulador[+box.dataset.fxp]; if (!p) return;
    if (el.dataset.ff) { p[el.dataset.ff] = el.value; if (el.value.trim()) el.classList.remove("miss"); fxTouch(p); }
    else if (el.dataset.fr) { const [k, i] = el.closest("[data-row]").dataset.row.split(":"); const r = p[k][+i]; r[el.dataset.fr] = el.type === "checkbox" ? el.checked : el.dataset.money !== undefined ? (el.value.trim() === "" ? "" : num(el.value)) : el.value; fxTouch(p); }
  });
  B.addEventListener("change", e => {
    const el = e.target, box = el.closest("[data-fxp]"); if (!box) return;
    const p = W.rep.formulador[+box.dataset.fxp];
    if (el.dataset.money !== undefined && el.value.trim()) el.value = fmt(num(el.value));
    if (el.dataset.ff === "intervencion") fxHeredar(p);
    if (el.dataset.ff === "intervencion" || el.dataset.money !== undefined || el.dataset.fr === "conf" || el.dataset.fr === "c") stepForm();
  });
  B.addEventListener("click", e => {
    const b = e.target.closest("[data-fx]"); if (!b) return;
    const a = b.dataset.fx, L2 = W.rep.formulador, p = FXsel != null ? L2[FXsel] : null;
    if (a === "nuevo") { if (!W.rep.intervenciones.length) { toast("Registre primero una intervención en el paso 3", true); return; } fxNuevo(); return; }
    if (a === "abrir") { FXsel = +b.dataset.i; stepForm(); scrollTo({ top: $("#v-municipio").offsetTop, behavior: "smooth" }); return; }
    if (a === "volver") { FXsel = null; stepForm(); return; }
    if (a === "borrar") { const x = L2[+b.dataset.i]; if (b.dataset.confirm !== "1") { b.dataset.confirm = "1"; b.textContent = "¿Eliminar? Confirmar"; setTimeout(() => { if (b.isConnected) { b.dataset.confirm = ""; b.textContent = "Eliminar"; } }, 4000); return; } L2.splice(+b.dataset.i, 1); touch(); fxBackup(); stepForm(); toast(`${x.id} eliminado. El proyecto que ya esté en la Cartera se conserva.`); return; }
    if (a === "pdf") { fxPDF(L2[+b.dataset.i]); return; }
    if (!p) return;
    if (a === "paso") { p.paso = +b.dataset.i; fxTouch(p); stepForm(); scrollTo({ top: $("#v-municipio").offsetTop, behavior: "smooth" }); return; }
    if (a === "sug") { const k = b.dataset.k; p[k] = k === "objGeneral" ? fxPositivo(p.problema) : String(p.causas || "").split("\n").filter(s => s.trim()).slice(0, 4).map(fxPositivo).join("\n"); fxTouch(p); stepForm(); return; }
    if (a === "addrow") { p[b.dataset.k].push({}); fxTouch(p); stepForm(); return; }
    if (a === "delrow") { p[b.dataset.k].splice(+b.dataset.i, 1); if (!p[b.dataset.k].length) p[b.dataset.k].push({}); fxTouch(p); stepForm(); return; }
    if (a === "ck") { p.chk = p.chk || {}; p.chk[b.dataset.k] = p.chk[b.dataset.k] === b.dataset.v ? "" : b.dataset.v; fxTouch(p); stepForm(); return; }
    if (a === "cartera") { fxCartera(p); return; }
  });
}
function fxHeredar(p) {
  const iv = W.rep.intervenciones.find(x => x.id === p.intervencion); if (!iv) return;
  if (!p.pobObjetivo && iv.poblacion) p.pobObjetivo = iv.poblacion;
  if (!p.nombre && iv.nombre) p.nombre = iv.nombre;
  const nec = W.rep.necesidades.find(x => x.id === iv.necesidad);
  if (nec) { if (!p.pobAfectada && nec.personas) p.pobAfectada = nec.personas; if (!p.localizacion && nec.ubicacion) p.localizacion = nec.ubicacion; if (!p.fuentePob && nec.fuente) p.fuentePob = nec.fuente; }
  if (!p.responsable && W.rep.ident && W.rep.ident.dependencia) p.responsable = W.rep.ident.dependencia;
  fxTouch(p);
}
function fxPositivo(t) {
  t = String(t || "").trim().replace(/\.$/, ""); if (!t) return "";
  const M = [[/^deficientes?\s+/i, "Mejorar "], [/^insuficientes?\s+/i, "Aumentar "], [/^baj[oa]s?\s+/i, "Aumentar "], [/^alt[oa]s?\s+/i, "Reducir "], [/^da[ñn]o\s+/i, "Reparar el daño "], [/^limitad[oa]s?\s+/i, "Ampliar "], [/^ausencia de\s+/i, "Disponer de "], [/^vulnerabilidad\s+/i, "Reducir la vulnerabilidad "], [/^riesgo\s+/i, "Reducir el riesgo "]];
  for (const [r, s] of M) if (r.test(t)) return s + t.replace(r, "");
  return "Mejorar: " + t.charAt(0).toLowerCase() + t.slice(1);
}
function fxCartera(p) {
  const e = fxEval(p), P = W.rep.proyectos, est = k => { const v = (p.chk || {})[k]; return v === "Sí" || v === "En trámite" ? v : v === "No" ? "No" : ""; };
  let x = p.proyecto && P.find(y => y.id === p.proyecto);
  if (!x) { x = { id: nextId(P, "P") }; P.push(x); p.proyecto = x.id; }
  const sinConf = (p.fuentes || []).filter(f => !f.conf && f.f && num(f.v)).sort((a, b) => num(b.v) - num(a.v))[0];
  Object.assign(x, {
    intervencion: p.intervencion, etapa: e.etapa, nombre: p.nombre, responsable: p.responsable || x.responsable || "",
    problema: p.problema || "", objetivo: p.objGeneral || "", producto: ((p.productos || [])[0] || {}).p || "",
    localizacion: p.localizacion || "", beneficiarios: p.pobObjetivo || "", costo: e.costo || "", confirmado: e.conf || "",
    fuente: (p.fuentes || []).filter(f => f.conf && f.f).map(f => f.f + (f.ent ? " (" + f.ent + ")" : "")).join("; "),
    via: sinConf ? sinConf.f : x.via || "", estudios: est("estudios"), predio: (p.chk || {}).predio === "No aplica" ? "Sí" : est("predio"), presupuesto: est("apu"),
    proximoPaso: e.pend.length ? "Completar: " + e.pend.filter(c => c[2]).map(c => c[1].split(/[,(]/)[0].trim().toLowerCase()).slice(0, 3).join("; ") : "Presentar a la fuente de financiación",
    formulador: p.id
  });
  fxTouch(p); renderSteps(); stepForm();
  toast(`${x.id} ${e.etapa === "Factibilidad y diseños" ? "quedó en la Cartera como Fase III y se publicará en Proyectos Fase III" : "quedó en la Cartera como " + e.etapa.toLowerCase()}`);
}

/* ---------- preproyecto en PDF (ventana de impresión) ---------- */
const FX_IMG = {};
async function fxImg(u) { if (FX_IMG[u]) return FX_IMG[u]; try { const b = await (await fetch(u)).blob(); FX_IMG[u] = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); }); } catch (e) { FX_IMG[u] = u; } return FX_IMG[u]; }
async function fxPDF(p, muniOverride) {
  try { traza("Generó un preproyecto en PDF", (p.id || "") + " · " + (p.nombre || "").slice(0, 120), muniOverride || (W && W.dane) || ""); } catch (e) {}
  const w = window.open("", "_blank");
  if (!w) { toast("Permita las ventanas emergentes para descargar el PDF", true); return; }
  w.document.write("<p style=\"font:14px sans-serif;padding:20px\">Preparando el preproyecto…</p>");
  const lg1 = await fxImg(location.origin + "/img/gobierno-caldas.png"), lg2 = await fxImg(location.origin + "/img/reconstruir.png");
  const e = fxEval(p), m = MUNI[muniOverride || W.dane] || {}, iv = (muniOverride ? [] : W.rep.intervenciones).find(x => x.id === p.intervencion) || p._iv || {};
  const lin = LINEA[iv.linea] || {}, F = fxFuentes(p), n = FX_NIV[e.nivel];
  const li = t => String(t || "").split("\n").filter(s => s.trim()).map(s => `<li>${esc(s)}</li>`).join("") || "<li>—</li>";
  const row = (a, b) => `<tr><th>${a}</th><td>${b || "—"}</td></tr>`;
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Preproyecto ${esc(p.id)} · ${esc(m.nombre || "")}</title>
  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@600;700&family=Lato:wght@400;700&display=swap" rel="stylesheet">
  <style>@page{size:Letter;margin:16mm 16mm 18mm}*{box-sizing:border-box}body{font:10.5pt/1.45 Lato,Arial,sans-serif;color:#16292b;margin:0}
  h1,h2,h3{font-family:Poppins,Arial,sans-serif;color:#0f5c5c;margin:0}h1{font-size:17pt;line-height:1.2;margin:6px 0 4px}h2{font-size:12pt;margin:18px 0 6px;padding-bottom:4px;border-bottom:2px solid #c8902a;break-after:avoid}
  .top{display:flex;justify-content:space-between;align-items:center;border-bottom:4px solid #0f5c5c;padding-bottom:8px}.top img{height:38px}.eb{font:700 8pt Poppins,Arial;letter-spacing:.08em;text-transform:uppercase;color:#c8902a}
  table{width:100%;border-collapse:collapse;margin:4px 0;font-size:9.5pt}th,td{border:1px solid #e3ddd0;padding:5px 7px;text-align:left;vertical-align:top}th{background:#f3eee2;width:30%;font-weight:700}
  table.g th{width:auto}td.r{text-align:right;white-space:nowrap}ul{margin:2px 0 2px 16px;padding:0}
  .sem{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}.sem div{background:#f3eee2;border-radius:8px;padding:8px 10px;border-top:4px solid #0f5c5c}.sem b{display:block;font:700 14pt Poppins,Arial;color:#0b2b2e}.sem span{font-size:8.5pt;color:#5b6b6c}
  .v{border-top-color:#3a8a3f!important}.a{border-top-color:#c8902a!important}.ro{border-top-color:#b4412f!important}
  .ok{color:#22663a;font-weight:700}.no{color:#b4412f;font-weight:700}.tr{color:#8a5a1d;font-weight:700}
  .foot{margin-top:18px;font-size:8pt;color:#5b6b6c;border-top:1px solid #e3ddd0;padding-top:6px}.print{position:fixed;top:10px;right:10px;font:600 12px Poppins,Arial;background:#0f5c5c;color:#fff;border:0;border-radius:8px;padding:10px 14px;cursor:pointer}@media print{.print{display:none}}</style></head><body>
  <button class="print" onclick="print()">Guardar como PDF</button>
  <div class="top"><img src="${lg1}" alt="Gobierno de Caldas"><img src="${lg2}" alt="Caldas, Reconstruir es Avanzar"></div>
  <p class="eb" style="margin-top:12px">Preproyecto MGA · ${esc(m.nombre || "")} · ${esc(p.id)}</p><h1>${esc(p.nombre || "(sin nombre)")}</h1>
  <p style="margin:0;color:#5b6b6c">Plan de Acción Específico para la Recuperación · Caldas · Generado el ${new Date().toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" })}</p>
  <div class="sem"><div class="${e.nivel === "verde" ? "v" : e.nivel === "amarillo" ? "a" : "ro"}"><b>${n[1]}</b><span>Madurez · etapa sugerida: ${esc(e.etapa)}</span></div><div><b>${Math.round(e.pct * 100)} %</b><span>Formulación MGA</span></div><div><b>${e.critOk} de ${e.critN}</b><span>Requisitos indispensables de Fase III</span></div></div>
  <h2>1. Datos básicos</h2><table>${row("Municipio", esc(m.nombre ? m.nombre + " (DANE " + m.dane + ") · " + m.subregion : ""))}${row("Intervención del PAE", esc([p.intervencion, iv.nombre].filter(Boolean).join(" · ")))}${row("Línea del PAE", esc(lin.nombre ? iv.linea + " · " + lin.nombre : ""))}${row("Sector MGA", esc(p.sector))}${row("Tipo de intervención", esc(p.tipo))}${row("Formulador", esc(p.responsable))}</table>
  <h2>2. Identificación del problema</h2><table>${row("Problema central", esc(p.problema))}${row("Magnitud", esc(p.magnitud))}${row("Causas", `<ul>${li(p.causas)}</ul>`)}${row("Efectos", `<ul>${li(p.efectos)}</ul>`)}</table>
  <h2>3. Participantes y población</h2><table>${row("Participantes", `<ul>${li(p.actores)}</ul>`)}${row("Población afectada", p.pobAfectada ? fmt(num(p.pobAfectada)) : "")}${row("Población objetivo", p.pobObjetivo ? fmt(num(p.pobObjetivo)) : "")}${row("Fuente", esc(p.fuentePob))}${row("Localización", esc([p.localizacion, p.zona, p.coordenadas].filter(Boolean).join(" · ")))}</table>
  <h2>4. Objetivos</h2><table>${row("Objetivo general", esc(p.objGeneral))}${row("Objetivos específicos", `<ul>${li(p.objEspecificos)}</ul>`)}${row("Indicador y meta", esc([p.indicadorObj, p.metaObj && "Meta: " + fmt(num(p.metaObj))].filter(Boolean).join(" · ")))}</table>
  <h2>5. Alternativas</h2><table>${row("Alternativa seleccionada", esc(p.alternativa))}${row("Otras evaluadas", `<ul>${li(p.otrasAlt)}</ul>`)}${row("Justificación", esc(p.justAlt))}</table>
  <h2>6. Estudio de necesidades y análisis técnico</h2><table>${row("Bien o servicio", esc(p.bien))}${row("Demanda · oferta · déficit", p.demanda || p.oferta ? `${fmt(num(p.demanda))} · ${fmt(num(p.oferta))} · <b>${fmt(num(p.demanda) - num(p.oferta))}</b>` : "")}${row("Descripción técnica", esc(p.descTecnica))}${row("Ejecución", esc([p.duracion && p.duracion + " meses", p.inicio && "inicio en " + p.inicio].filter(Boolean).join(", ")))}${row("Operación y mantenimiento", esc(p.sostenibilidad))}</table>
  <h2>7. Cadena de valor</h2><table class="g"><tr><th>Obj.</th><th>Producto</th><th>Unidad</th><th>Cantidad</th><th>Actividades</th><th>Costo</th></tr>${(p.productos || []).filter(x => x.p || num(x.costo)).map(x => `<tr><td>${esc(x.obj || "")}</td><td>${esc(x.p || "")}</td><td>${esc(x.u || "")}</td><td class="r">${x.c ? fmt(num(x.c)) : ""}</td><td>${esc(x.act || "")}</td><td class="r">${money(num(x.costo))}</td></tr>`).join("")}<tr><th colspan="5">Costo total</th><td class="r"><b>${money(e.costo)}</b></td></tr></table>
  <h2>8. Riesgos</h2><table class="g"><tr><th>Tipo</th><th>Riesgo</th><th>Prob.</th><th>Impacto</th><th>Mitigación</th></tr>${(p.riesgos || []).filter(x => x.desc).map(x => `<tr><td>${esc(x.tipo || "")}</td><td>${esc(x.desc)}</td><td>${esc(x.prob || "")}</td><td>${esc(x.imp || "")}</td><td>${esc(x.mit || "")}</td></tr>`).join("") || "<tr><td colspan=5>—</td></tr>"}</table>
  <h2>9. Fuentes de financiación</h2><table class="g"><tr><th>Fuente</th><th>Entidad o detalle</th><th>Estado</th><th>Valor</th></tr>${(p.fuentes || []).filter(x => x.f || num(x.v)).map(x => `<tr><td>${esc(x.f || "")}</td><td>${esc(x.ent || "")}</td><td>${x.conf ? '<span class="ok">Confirmado</span>' : "Por gestionar"}</td><td class="r">${money(num(x.v))}</td></tr>`).join("")}<tr><th colspan="3">Total · confirmado ${money(e.conf)}</th><td class="r"><b>${money(e.fin)}</b></td></tr></table>
  <p style="font-size:9pt"><b>Fuentes que suelen encajar (orientativo):</b> ${F.map(x => esc(x[0])).join(" · ")}.</p>
  <h2>10. Requisitos de Fase III</h2><table class="g"><tr><th>Requisito</th><th>Estado</th></tr>${FX_CHK.map(([k, t, c]) => { const v = (p.chk || {})[k] || "Sin responder"; return `<tr><td>${c ? "★ " : ""}${esc(t)}</td><td class="${v === "Sí" || v === "No aplica" ? "ok" : v === "En trámite" ? "tr" : "no"}">${esc(v)}</td></tr>`; }).join("")}</table>
  ${e.alertas.length ? `<h2>Observaciones de coherencia</h2><ul>${e.alertas.map(a => `<li>${esc(a)}</li>`).join("")}</ul>` : ""}
  <p class="foot">Preproyecto generado con el Formulador MGA de la plataforma paecaldas.co (Gobernación de Caldas · Equipo coordinador de la reconstrucción). Estructura basada en la Metodología General Ajustada (MGA) del Departamento Nacional de Planeación. No reemplaza los estudios y diseños firmados por profesional idóneo ni el registro en la MGA Web. ★ = requisito indispensable para Fase III.</p>
  <script>addEventListener("load",function(){(document.fonts?document.fonts.ready:Promise.resolve()).then(function(){setTimeout(function(){try{print()}catch(e){}},300)})})<\/script></body></html>`;
  w.document.open(); w.document.write(html); w.document.close();
}

/* ---------- panel de la Gobernación ---------- */
function gFormulador() {
  const rows = [];
  G.reportes.forEach(r => ((r.reporte || {}).formulador || []).forEach(p => { const iv = ((r.reporte || {}).intervenciones || []).find(x => x.id === p.intervencion) || {}; rows.push({ r, p: Object.assign({}, p, { _iv: iv }), e: fxEval(p) }); }));
  rows.sort((a, b) => ({ verde: 0, amarillo: 1, rojo: 2 }[a.e.nivel] - { verde: 0, amarillo: 1, rojo: 2 }[b.e.nivel]) || b.e.pct - a.e.pct);
  const c = k => rows.filter(x => x.e.nivel === k).length;
  $("#gBody").innerHTML = `<div class="listhead"><h2>Formulador MGA · preproyectos de los municipios</h2></div>
   <p class="muted">Proyectos que los municipios estructuran con el asistente. El semáforo combina la formulación MGA y los requisitos indispensables de Fase III. Úselo para priorizar asistencia técnica: los amarillos son los más cercanos a convertirse en Fase III.</p>
   <div class="grid4"><div class="stat"><b class="num">${rows.length}</b><span>preproyectos en ${new Set(rows.map(x => x.r.dane)).size} municipios</span></div><div class="stat g"><b class="num">${c("verde")}</b><span>en Fase III</span></div><div class="stat"><b class="num">${c("amarillo")}</b><span>en prefactibilidad</span></div><div class="stat v"><b class="num">${money(rows.reduce((a, x) => a + x.e.costo, 0))}</b><span>costo formulado</span></div></div>
   ${rows.length ? `<div class="scroll" style="margin-top:14px"><table class="t"><thead><tr><th>Municipio</th><th>ID</th><th>Proyecto</th><th>Sector</th><th>Madurez</th><th class="r">Formulación</th><th class="r">Indisp.</th><th class="r">Costo</th><th>Cartera</th><th></th></tr></thead><tbody>
   ${rows.map((x, i) => `<tr><td><strong>${esc(x.r.municipio)}</strong></td><td>${esc(x.p.id)}</td><td>${esc(x.p.nombre || "(sin nombre)")}</td><td>${esc(x.p.sector || "")}</td><td><span class="fx-sem ${FX_NIV[x.e.nivel][0]}">${FX_NIV[x.e.nivel][1]}</span></td><td class="r num">${Math.round(x.e.pct * 100)} %</td><td class="r num">${x.e.critOk}/${x.e.critN}</td><td class="r num">${money(x.e.costo)}</td><td>${esc(x.p.proyecto || "—")}</td><td><button class="btn ghost xs" type="button" data-gfx="${i}">PDF</button></td></tr>`).join("")}</tbody></table></div>` : '<div class="empty" style="margin-top:14px">Ningún municipio ha formulado proyectos todavía.</div>'}`;
  $("#gBody").onclick = e => { const b = e.target.closest("[data-gfx]"); if (!b) return; const x = rows[+b.dataset.gfx]; fxPDF(x.p, x.r.dane); };
}

/* ---------- estilos ---------- */
(function () {
  const css = `
.fx-how{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:14px 0}
.fx-how div{background:var(--cream);border-radius:12px;padding:12px 14px;display:flex;gap:10px;align-items:center;font-size:14px}
.fx-how b{flex:none;width:28px;height:28px;border-radius:50%;background:var(--teal);color:#fff;display:grid;place-items:center;font:700 13px var(--head)}
.fx-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px;margin:14px 0}
.fx-card{background:#fff;border:1px solid var(--line);border-radius:14px;padding:16px;display:grid;gap:8px;box-shadow:var(--shadow)}
.fx-card header{display:flex;justify-content:space-between;align-items:center}.fx-card h3{font-size:16px}
.fx-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:4px}
.fx-sem{display:inline-block;font:700 11.5px/1 var(--head);padding:6px 10px;border-radius:999px;white-space:nowrap}
.fx-sem.ok{background:#e3f1e7;color:#22663a}.fx-sem.mid{background:#fbf0d6;color:#7a5a12}.fx-sem.low{background:#f7e4df;color:#9a3423}
.fx-pbar{height:8px;background:#ece6d8;border-radius:999px;overflow:hidden}.fx-pbar i{display:block;height:100%;background:var(--teal);border-radius:999px}
.fx-wrap{display:grid;grid-template-columns:250px minmax(0,1fr);gap:22px;align-items:start}
.fx-nav{position:sticky;top:130px;display:grid;gap:2px;background:#fff;border:1px solid var(--line);border-radius:14px;padding:10px}
.fx-nav button{all:unset;cursor:pointer;display:flex;gap:10px;align-items:center;padding:8px 10px;border-radius:9px;font:600 13.5px var(--head);color:var(--muted)}
.fx-nav button i{flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;background:#ece6d8;color:var(--dark);font:700 12px var(--head);font-style:normal}
.fx-nav button.done i{background:var(--green);color:#fff}
.fx-nav button[aria-current]{background:var(--soft);color:var(--teal)}.fx-nav button[aria-current] i{background:var(--teal);color:#fff}
.fx-side{display:grid;gap:6px;border-top:1px solid var(--line);margin-top:8px;padding:12px 6px 4px;font-size:13px;color:var(--muted)}
.fx-main{background:#fff;border:1px solid var(--line);border-radius:16px;padding:22px;display:grid;gap:12px;box-shadow:var(--shadow)}
.fx-h{font-size:22px}
.fx-ej{display:block;background:var(--cream);border-radius:8px;padding:6px 9px;margin-top:2px;color:var(--ink)!important}
.fx-foot{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;border-top:1px solid var(--line);padding-top:14px;margin-top:6px}
.fx-rows{display:grid;gap:10px;margin-bottom:10px}
.fx-row{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:end;background:var(--cream);border-radius:12px;padding:12px}
.fx-row label.f{flex:1 1 120px}.fx-row label.f.w{flex:2 1 220px}.fx-row .btn{flex:none;margin-bottom:4px}
.fx-tot{margin:10px 0 0;font-size:14.5px}
.fx-chk{display:grid;gap:8px}
.fx-ck{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;background:var(--cream);border-radius:12px;padding:10px 14px;border-left:5px solid #d9cdb4;font-size:14px}
.fx-ck.ok{border-left-color:var(--green)}.fx-ck.mid{border-left-color:var(--gold)}
.fx-ck div{display:flex;gap:4px;flex-wrap:wrap}
.fx-ck button{all:unset;cursor:pointer;font:600 12.5px var(--head);padding:7px 11px;border-radius:999px;background:#fff;color:var(--muted);box-shadow:inset 0 0 0 1px var(--line)}
.fx-ck button[aria-pressed="true"]{background:var(--teal);color:#fff;box-shadow:none}
.fx-res{display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) 1.6fr;gap:12px;border-radius:16px;padding:16px;background:var(--cream);border-top:5px solid #b4412f}
.fx-res.ok{border-top-color:var(--green)}.fx-res.mid{border-top-color:var(--gold)}
.fx-big b{display:block;font:800 26px/1.1 var(--head);color:var(--dark)}.fx-big span{font-size:13px;color:var(--muted)}
.fx-verd{display:grid;gap:6px;align-content:start}.fx-verd p{margin:0;font-size:14px}
.fx-falt{margin:8px 0 0 18px;padding:0;display:grid;gap:5px;font-size:14px}
.fx-fte{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-top:10px}
.fx-fte div{background:var(--soft);border-radius:10px;padding:10px 12px;display:grid;gap:3px;font-size:13.5px}.fx-fte b{font-family:var(--head);color:var(--teal)}
.fx-out{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}
.f3promo{display:grid;grid-template-columns:1.4fr 1fr;gap:18px;align-items:center;background:var(--dark);color:#fff;border-radius:18px;padding:22px 26px;margin:22px 0 4px}
.f3promo h3{color:#fff;font-size:21px}.f3promo p{margin:6px 0 0;color:#d7e4e2;font-size:14.5px}
.f3promo ol{margin:0;padding-left:18px;display:grid;gap:4px;font-size:14px;color:#d7e4e2}
@media (max-width:900px){.fx-wrap{grid-template-columns:1fr}.fx-nav{position:static;grid-template-columns:repeat(auto-fill,minmax(160px,1fr))}.fx-side{grid-column:1/-1}.fx-res{grid-template-columns:repeat(3,minmax(0,1fr))}.fx-verd{grid-column:1/-1}.fx-how{grid-template-columns:repeat(2,minmax(0,1fr))}.f3promo{grid-template-columns:1fr}}
@media (max-width:560px){.fx-nav{display:flex;overflow-x:auto;gap:4px}.fx-nav button{flex:none}.fx-nav button span{display:none}.fx-nav button[aria-current] span{display:inline}.fx-side{flex:none;min-width:200px;border-top:0;border-left:1px solid var(--line);margin:0;padding:4px 10px}.fx-lh h2{font-size:19px;flex-basis:100%!important;order:3}.fx-res{grid-template-columns:1fr}.fx-how{grid-template-columns:1fr}.fx-main{padding:16px}}`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();
