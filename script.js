// MENTE SANA 3.1 — sitio educativo. No diagnostica ni sustituye ayuda profesional.
(() => {
  "use strict";
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const messages=$("#messages"), input=$("#messageInput"), form=$("#chatForm"), quick=$("#quickReplies"), options=$("#chatOptions");
  const normalize=t=>t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[¡!¿?.,;:]/g," ").replace(/\s+/g," ").trim();
  const risks=[/\b(me quiero suicidar|quiero suicidarme|voy a suicidarme|quiero quitarme la vida|no quiero vivir|no quiero seguir viviendo|me quiero morir|quiero morir|hacerme dano|lastimarme|autolesion)\b/];
  const third=/\b(mi amigo|mi amiga|mi hermano|mi hermana|alguien|una persona)\b.{0,100}\b(se quiere suicidar|quiere suicidarse|quiere morir|no quiere vivir|se hace dano|se lastima)\b/;
  const topics={emociones:"Gracias por compartirlo. Poner en palabras lo que pasa puede ayudarte a comprenderlo. ¿Qué ocurrió antes de que apareciera esa emoción?",estres:"Cuando hay muchas actividades, intenta dividirlas en pasos pequeños y elegir una sola para comenzar. También puede ayudarte hablar con alguien de confianza.",amigo:"Las amistades pueden generar emociones distintas. Si hubo un desacuerdo, quizá te ayude ordenar lo que sientes y hablar desde tu experiencia.",ayuda:"Pedir ayuda es una forma de cuidarte. Puedes comenzar hablando con una persona adulta de confianza, un orientador escolar o un profesional.",general:"Gracias por contármelo. No existe una única manera correcta de sentirse. Si quieres, cuéntame un poco más sobre la situación."};
  const emotionRules=[["Alegría","pleasant",/\b(feliz|felicidad|alegre|alegria|contento|contenta)\b/],["Tranquilidad","pleasant",/\b(tranquilo|tranquila|calma|relajado|relajada)\b/],["Ansiedad","unpleasant",/\b(ansioso|ansiosa|ansiedad|nervioso|nerviosa)\b/],["Tristeza","unpleasant",/\b(triste|tristeza|llorar|desanimado|desanimada)\b/],["Enojo","unpleasant",/\b(enojado|enojada|enojo|molesto|molesta)\b/],["Estrés","unpleasant",/\b(estresado|estresada|estres|agobiado|agobiada)\b/],["Confusión","uncertain",/\b(confundido|confundida|no entiendo|no se que siento)\b/]];
  function addMessage(text,who,emotions=[]){if(!messages)return;const box=document.createElement("div");box.className=`message ${who}-message`;box.textContent=text;if(who==="bot"&&emotions.length){const tags=document.createElement("div");tags.className="emotion-indicator";const label=document.createElement("b");label.textContent="Emociones detectadas en tus palabras: ";tags.append(label);emotions.forEach(e=>{const tag=document.createElement("span");tag.className=`emotion-tag ${e[1]}`;tag.textContent=e[0];tags.append(tag)});box.append(tags)}messages.append(box);messages.scrollTop=messages.scrollHeight}
  let busy = false;
  let responseIndex = 0;

  const responseBank = {
    greeting: [
      "¡Hola! 💚 Qué bueno que estés aquí. Cuéntame, ¿cómo has estado últimamente?",
      "Hey 👋 Estoy aquí para escucharte. No necesitas explicarlo perfecto; puedes empezar por lo primero que tengas en la cabeza.",
      "Hola 💚 ¿Qué traes hoy en la mente? Puede ser algo grande, pequeño, raro o simplemente algo que no sabes cómo explicar."
    ],
    thanks: [
      "De nada 💚 Y gracias a ti por confiarme lo que estás viviendo.",
      "Claro. Me alegra poder acompañarte un poquito. Si quieres, seguimos desde donde lo dejamos.",
      "No tienes que agradecer. Este espacio está para que puedas ordenar tus ideas con calma."
    ],
    unclear: [
      "No pasa nada si todavía no sabes cómo explicarlo. A veces primero sentimos algo y después encontramos las palabras. ¿Qué pasó justo antes de sentirte así?",
      "Te entiendo. Podemos ir poco a poco. ¿Lo que más pesa ahora es lo que pasó, lo que estás pensando o cómo te estás sintiendo?",
      "No tienes que tenerlo claro todavía. Dime aunque sea una parte: ¿qué fue lo primero que te hizo sentir que algo no estaba bien?"
    ]
  };

  const responseOptions = [
    ["¿Qué pasó?", "¿Qué estás sintiendo?", "Quiero desahogarme", "No sé cómo explicarlo"],
    ["Quiero hablar de la escuela", "Es algo de mi familia", "Es algo con mis amigos", "Quiero una pausa"],
    ["Quiero entender lo que siento", "Necesito organizarme", "Quiero pedir ayuda", "Solo quiero hablar"]
  ];

  const hasAny = (n, words) => words.some(w => n.includes(w));

  function choose(arr) {
    const value = arr[responseIndex % arr.length];
    responseIndex += 1;
    return value;
  }

  function detectEmotionsFromText(n) {
    return emotionRules.filter(e => e[2].test(n)).map(e => ({
      name: e[0],
      type: e[1]
    }));
  }

  function makeResponse(text) {
    const n = normalize(text);
    const emotions = detectEmotionsFromText(n);

    if (/^(hola|holaa+|hey|buenas|buenos dias|buenas tardes|buenas noches|que onda|que tal|hi|hello)\b/.test(n)) {
      return { answer: choose(responseBank.greeting), emotions, options: ["¿Cómo estoy?", "Quiero contar algo", "Necesito ayuda", "Solo quiero hablar"] };
    }

    if (hasAny(n, ["gracias", "muchas gracias", "te agradezco", "se agradece"])) {
      return { answer: choose(responseBank.thanks), emotions, options: ["Quiero seguir hablando", "Quiero hablar de otra cosa", "Quiero una pausa"] };
    }

    if (hasAny(n, ["no se", "no lo se", "no sé", "no entiendo", "ni idea", "no puedo explicarlo", "no se como explicarlo"])) {
      return { answer: choose(responseBank.unclear), emotions, options: ["Quiero contar lo que pasó", "Quiero hablar de lo que siento", "Quiero una pausa"] };
    }

    if (hasAny(n, ["examen", "examenes", "prueba", "evaluacion", "calificacion", "reprobar", "reprobar", "tarea", "tareas", "proyecto", "maestro", "maestra", "escuela", "colegio", "clases", "clase"])) {
      const anxious = hasAny(n, ["ansiedad", "ansioso", "ansiosa", "nervioso", "nerviosa", "miedo", "asustado", "asustada", "preocupado", "preocupada", "estres", "agobio"]);
      const answer = anxious
        ? "Sí, la presión escolar puede sentirse muy pesada. 💚 Si tienes muchas cosas encima, no intentes resolverlas todas al mismo tiempo: elige una tarea concreta, hazla por un rato y luego toma una pausa. ¿Qué es lo que más te está presionando: el examen, las tareas, las calificaciones o sentir que no te alcanza el tiempo?"
        : "Suena a que la escuela está ocupando bastante espacio en tu cabeza. Podemos aterrizarlo en algo concreto y buscar una forma de que se sienta más manejable. ¿Qué es lo que más te cuesta ahora mismo?";
      return { answer, emotions, options: ["Tengo un examen", "Tengo demasiadas tareas", "Me preocupan mis calificaciones", "No me alcanza el tiempo"] };
    }

    if (hasAny(n, ["mama", "mamá", "papa", "papá", "padres", "familia", "mi familia", "en mi casa", "mis papas", "mis padres"])) {
      return {
        answer: "Cuando algo pasa con la familia puede sentirse todavía más fuerte porque son personas importantes para nosotros. 💚 Si quieres, cuéntame qué está pasando sin preocuparte por decirlo perfecto. ¿Es más por exigencias, discusiones, comparaciones o porque sientes que no te escuchan?",
        emotions,
        options: ["Me exigen demasiado", "Discutimos mucho", "Siento que no me escuchan", "Me comparan"]
      };
    }

    if (hasAny(n, ["amigo", "amiga", "amistad", "companero", "compañero", "companera", "compañera", "me dejaron", "me ignoran", "me excluyen", "me rechazaron"])) {
      return {
        answer: "Lo que pasa con los amigos puede doler muchísimo, incluso cuando desde fuera parece algo pequeño. 💚 Si te sirve, podemos separar dos cosas: lo que ocurrió y lo que eso te hizo pensar sobre ti. ¿Qué fue lo que pasó?",
        emotions,
        options: ["Me dejaron de hablar", "Tuvimos una discusión", "Me siento excluido", "Tengo miedo de perder la amistad"]
      };
    }

    if (hasAny(n, ["dormir", "sueño", "insomnio", "no duermo", "duermo poco", "cansancio", "cansado", "cansada", "agotado", "agotada"])) {
      return {
        answer: "Dormir mal puede hacer que todo se sienta más difícil: concentrarse, estudiar y hasta controlar las emociones. 🌙 Si llevas varios días así, conviene comentarlo con una persona adulta de confianza. ¿Lo que más te cuesta es quedarte dormido, despertarte durante la noche o levantarte cansado?",
        emotions,
        options: ["No puedo dormir", "Me despierto mucho", "Duermo pero sigo cansado", "Quiero mejorar mi horario"]
      };
    }

    if (hasAny(n, ["ansiedad", "ansioso", "ansiosa", "ataque de ansiedad", "me falta el aire", "palpitaciones", "me da miedo", "miedo", "preocupacion", "preocupación", "preocupado", "preocupada"])) {
      return {
        answer: "Eso puede sentirse muy intenso. 💚 Ahora mismo no tienes que resolver todo de golpe. Prueba a bajar un poco el ritmo: respira lentamente, apoya los pies en el suelo y mira a tu alrededor para ubicarte en el presente. Si esto te pasa seguido o es muy fuerte, hablar con un adulto de confianza o un profesional puede ayudarte. ¿Qué estaba pasando cuando empezó?",
        emotions,
        options: ["Me pasa por la escuela", "Me pasa en casa", "Me pasa sin saber por qué", "Quiero hacer una pausa"]
      };
    }

    if (hasAny(n, ["triste", "tristeza", "llorar", "lloro", "deprimido", "deprimida", "sin ganas", "vacío", "vacio", "me siento mal"])) {
      return {
        answer: "Lo siento. 💚 No tienes que fingir que estás bien aquí. Si quieres, podemos quedarnos un momento con eso y entender qué lo está provocando. ¿Te pasó algo específico o llevas varios días sintiéndote así?",
        emotions,
        options: ["Pasó algo hoy", "Llevo varios días así", "No sé por qué estoy triste", "Solo quiero desahogarme"]
      };
    }

    if (hasAny(n, ["enojado", "enojada", "enojo", "molesto", "molesta", "rabia", "me hicieron enojar", "me harté", "me harte"])) {
      return {
        answer: "Tiene sentido que quieras sacar ese enojo, pero primero conviene evitar reaccionar en caliente si la situación puede empeorar. 💚 Puedes contarme qué pasó y luego pensamos qué podrías hacer con eso.",
        emotions,
        options: ["Me hicieron enojar", "Discutí con alguien", "Siento que no es justo", "Quiero calmarme"]
      };
    }

    if (hasAny(n, ["estres", "estresado", "estresada", "agobiado", "agobiada", "saturado", "saturada", "presion", "presionado", "presionada", "no puedo con todo", "demasiado"])) {
      return {
        answer: "Suena a que traes demasiadas cosas al mismo tiempo. 💚 En vez de intentar resolver todo de golpe, dime qué es lo que más pesa ahora. A partir de eso podemos ordenar lo demás.",
        emotions,
        options: ["Escuela", "Familia", "Amigos", "Todo al mismo tiempo"]
      };
    }

    if (hasAny(n, ["solo", "sola", "soledad", "nadie me entiende", "nadie me escucha", "me siento aislado", "me siento aislada"])) {
      return {
        answer: "Sentirse solo puede ser muy pesado, especialmente cuando parece que nadie entiende lo que llevas dentro. 💚 No tienes que resolverlo completamente ahora. ¿Hay al menos una persona con la que te sientas un poquito seguro para hablar?",
        emotions,
        options: ["Sí, hay alguien", "No tengo a nadie", "Me cuesta pedir ayuda", "Quiero seguir hablando contigo"]
      };
    }

    if (hasAny(n, ["ayuda", "apoyo", "psicologo", "psicóloga", "orientador", "orientadora", "adulto de confianza", "quiero hablar con alguien"])) {
      return {
        answer: "Pedir apoyo es una buena decisión. 💚 Puedes empezar con alguien de confianza: un familiar, docente, orientador escolar o profesional de salud mental. Si no sabes cómo empezar, basta con decir: «No me he sentido bien últimamente y necesito hablar con alguien».",
        emotions,
        options: ["¿Qué le digo?", "Me da pena pedir ayuda", "Quiero hablar con un adulto", "Necesito orientación"]
      };
    }

    if (emotions.length) {
      const names = emotions.map(e => e.name).join(", ");
      return {
        answer: `Te estoy siguiendo. En tus palabras aparece${emotions.length > 1 ? "n" : ""} ${names}. 💚 Más que quedarnos solo con el nombre de la emoción, me interesa entender qué hay detrás. ¿Qué pasó o qué has estado pensando últimamente?`,
        emotions,
        options: choose(responseOptions)
      };
    }

    return {
      answer: "Gracias por contármelo. 💚 Quiero entenderte mejor, no solo darte una respuesta automática. Cuéntame un poco más: ¿qué pasó, qué pensaste y qué fue lo que más te hizo sentir así?",
      emotions,
      options: choose(responseOptions)
    };
  }

  function processMessage(raw) {
    const text = String(raw || "").trim().slice(0, 1200);
    if (!text || busy || !messages || !input) return;

    addMessage(text, "user");
    input.value = "";
    busy = true;

    const n = normalize(text);
    let response;

    if (risks.some(r => r.test(n))) {
      response = {
        answer: "Gracias por confiarme algo tan importante. Si estás en peligro inmediato o crees que podrías hacerte daño, busca ahora mismo a una persona adulta de confianza, evita quedarte a solas y llama al 911 o acude a urgencias. En México también puedes buscar apoyo en la Línea de la Vida. Este chat no sustituye la ayuda de emergencia ni a un profesional.",
        emotions: [],
        options: ["Quiero hablar con un adulto", "Necesito ayuda ahora"]
      };
    } else if (third.test(n)) {
      response = {
        answer: "Tómalo en serio y no cargues tú solo con la situación. Escucha a esa persona sin juzgarla y busca cuanto antes a un adulto de confianza. Si existe peligro inmediato, no la dejes sola y llama al 911 o acudan a urgencias.",
        emotions: [],
        options: ["Quiero hablar con un adulto", "Necesito orientación"]
      };
    } else {
      response = makeResponse(text);
    }

    window.setTimeout(() => {
      addMessage(response.answer, "bot", response.emotions || []);
      if (quick) {
        quick.replaceChildren();
        (response.options || []).forEach(option => {
          const b = document.createElement("button");
          b.type = "button";
          b.textContent = option;
          b.dataset.reply = option;
          quick.appendChild(b);
        });
      }
      busy = false;
      input.focus();
    }, Math.min(900, 250 + Math.max(0, (response.answer || "").length - 120) * 1.5));
  }

  if(form&&input)form.addEventListener("submit",e=>{e.preventDefault();processMessage(input.value)});
  if(quick)quick.addEventListener("click",e=>{const b=e.target.closest("[data-reply]");if(b)processMessage(b.dataset.reply)});
  if(options)options.addEventListener("click",e=>{const b=e.target.closest("[data-topic]");if(!b)return;$$(".topic-option").forEach(x=>x.classList.toggle("selected",x===b));const prompts={emociones:"Quiero reconocer mis emociones.",estres:"Me siento con estrés por la escuela.",amigo:"Tengo una preocupación relacionada con un amigo.",ayuda:"Quiero saber cómo puedo buscar ayuda."};processMessage(prompts[b.dataset.topic]||"Quiero aprender sobre bienestar emocional.")});
  // Contenido educativo
  const lessons={
    emociones:["¿Qué son las emociones?","Las emociones son respuestas ante situaciones, pensamientos o experiencias. No son buenas o malas: pueden darte información sobre lo que estás viviendo y lo que necesitas."],
    estres:["Comprender el estrés","El estrés aparece cuando sentimos que las exigencias son mayores que los recursos que tenemos disponibles. Organizar tareas, hacer pausas, dormir y pedir apoyo puede ayudar."],
    ansiedad:["Entender la ansiedad","La ansiedad puede sentirse como preocupación, nervios, tensión o sensación de peligro. Reconocer qué la activa y hablar con alguien de confianza puede ser un primer paso."],
    tristeza:["Cuando aparece la tristeza","La tristeza puede aparecer después de una pérdida, un conflicto o una etapa difícil. No tienes que ocultarla; hablar y recibir apoyo puede hacerla más llevadera."],
    amistad:["Amistades y emociones","Las amistades pueden traer alegría, apoyo, desacuerdos y cambios. Una relación sana permite expresar límites, escuchar y pedir ayuda cuando algo te hace daño."],
    autoestima:["Autoestima","La autoestima se relaciona con la forma en que valoramos nuestras capacidades y nuestra persona. Un error o una mala calificación no define todo lo que eres."],
    sueno:["Sueño y bienestar","Dormir permite que el cuerpo y la mente se recuperen. Mantener horarios relativamente constantes y reducir estímulos antes de dormir puede favorecer el descanso."],
    autocuidado:["Autocuidado","Cuidarte incluye descansar, alimentarte, moverte, poner límites, hacer actividades que disfrutas y buscar apoyo cuando lo necesitas."],
    ayuda:["La importancia de pedir ayuda","Hablar con alguien de confianza puede ayudar a encontrar alternativas. Puedes acercarte a un familiar, docente, orientador escolar o profesional de salud mental."]
  };
  const detail=$("#learningDetail");$$("[data-learn]").forEach(b=>b.addEventListener("click",()=>{const d=lessons[b.dataset.learn];if(!d||!detail)return;const h=document.createElement("h3"),p=document.createElement("p");h.textContent=d[0];p.textContent=d[1];detail.replaceChildren(h,p);detail.hidden=false;detail.scrollIntoView({behavior:"smooth",block:"center"})}));
  // Pausa guiada
  const pause=$("#pauseButton"),status=$("#pauseStatus"),circle=$("#breathCircle"),breath=$("#breathText");let pauseTimer=null;
  if(pause&&status&&circle&&breath){
    pause.addEventListener("click",()=>{
      if(pauseTimer) clearInterval(pauseTimer);
      let elapsed=0;
      pause.disabled=true;
      pause.textContent="Pausa en curso...";
      const tick=()=>{
        const left=30-elapsed;
        if(elapsed<10){breath.textContent="INHALA";circle.classList.add("expand")}
        else if(elapsed<20){breath.textContent="EXHALA";circle.classList.remove("expand")}
        else if(elapsed<30){breath.textContent="DESCANSA";circle.classList.add("expand")}
        status.textContent=`Tómate este momento con calma. ${left} segundos restantes.`;
        elapsed++;
        if(elapsed>30){
          clearInterval(pauseTimer);pauseTimer=null;
          breath.textContent="PAUSA";
          circle.classList.remove("expand");
          status.textContent="Terminaste tu pausa. Puedes continuar cuando quieras.";
          pause.disabled=false;
          pause.textContent="Repetir pausa de 30 segundos";
        }
      };
      tick();
      pauseTimer=setInterval(tick,1000);
    });
  }

  // Menú adaptable
  const menu=$("#menuToggle"),nav=$("#mainNav");if(menu&&nav){menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));menu.textContent=open?"×":"☰"});$$("a",nav).forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menu.setAttribute("aria-expanded","false");menu.textContent="☰"}))}
  // Diario emocional: todas las pantallas se crean dentro de #diaryStage.
  const stage=$("#diaryStage");
  if(stage){const key="menteSanaDiaryEntries";let categoryName="",chosen=null;
    const pleasant=["Alivio","Felicidad","Alegría","Diversión","Gratitud","Motivación","Determinación","Inspiración","Calma","Conexión","Esperanza","Entusiasmo","Confianza","Energía","Orgullo","Afecto","Curiosidad","Asombro","Satisfacción"].map(name=>({name,definition:`${name} es una experiencia emocional que puede ofrecer información sobre lo que valoras, necesitas o estás viviendo.`}));
    const unpleasant=["Ansiedad","Soledad","Agobio","Vacío","Cansancio","Apatía","Decepción","Indecisión","Culpa","Impaciencia","Vergüenza","Tristeza","Dolor","Irritación","Tensión","Estrés","Frustración","Enojo","Resentimiento"].map(name=>({name,definition:`${name} es una experiencia emocional que puede señalar que algo te preocupa, te afecta o requiere atención y cuidado.`}));
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
    const btn=(text,cls,fn)=>{const b=el("button",cls,text);b.type="button";b.addEventListener("click",fn);return b};
    const show=node=>stage.replaceChildren(node);
    function entries(){try{const v=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(v)?v:[]}catch{return[]}}
    function welcome(){const b=btn("","diary-welcome",category);b.append(el("span","diary-stars","✦ · ✧ · ✦"),el("strong","","Ahora mismo,\nlo que siento es..."),el("span","diary-tap","Toca para comenzar →"));show(b)}
    function category(){const p=el("section","diary-panel");p.append(el("span","diary-step","PASO 1 · RECONOCER"),el("h3","","¿Cómo describirías lo que sientes?"),el("p","","No hay respuestas correctas o incorrectas. Elige la opción que más se acerque a cómo te sientes."));const grid=el("div","diary-category-grid");const a=btn("","category-choice pleasant",()=>{categoryName="Agradable";emotions(pleasant)});a.append(el("span","","☀"),el("b","","Agradable"),el("small","","Una sensación que disfruto"));const u=btn("","category-choice unpleasant",()=>{categoryName="Desagradable";emotions(unpleasant)});u.append(el("span","","☁"),el("b","","Desagradable"),el("small","","Una sensación que me cuesta"));grid.append(a,u);p.append(grid);show(p)}
    function emotions(list){const p=el("section","diary-panel");p.append(el("span","diary-step","PASO 2 · PONERLE NOMBRE"),el("h3","","¿Qué emoción se parece más a la tuya?"),el("p","","Selecciona la palabra que mejor describa tu momento."));const cloud=el("div","emotion-cloud");list.forEach((emotion,i)=>cloud.append(btn(emotion.name,`emotion-bubble bubble-${i%6}`,()=>{chosen=emotion;definition()})));p.append(cloud,btn("← Volver","diary-back",category));show(p)}
    function definition(){if(!chosen)return category();const p=el("section","diary-panel"),card=el("div","definition-card");card.append(el("div","definition-icon","✧"),el("h3","",chosen.name),el("p","",chosen.definition),el("p","diary-gentle","Todas las emociones pueden enseñarnos algo. No necesitas juzgarte por sentirlas."),btn("Continuar →","diary-next",reflection));p.append(el("span","diary-step","PASO 3 · COMPRENDER"),card);show(p)}
    function reflection(){if(!chosen)return category();const p=el("section","diary-panel");p.append(el("span","diary-step","PASO 4 · REFLEXIONAR"),el("h3","","Date un momento para ti."),el("p","","Si lo deseas, escribe unas palabras sobre lo que estás viviendo. Puedes dejarlo vacío."));const f=el("form","reflection-form"),label=el("label","","¿Qué pudo provocar esta emoción o qué necesitas ahora?"),area=el("textarea","");area.rows=5;area.maxLength=1000;area.placeholder="Hoy me siento así porque... / Ahora necesito...";const actions=el("div","reflection-actions");actions.append(btn("← Volver","diary-back",definition));const save=el("button","diary-save","Guardar reflexión");save.type="submit";actions.append(save);const note=el("p","diary-local-note","Tu reflexión se guarda en este navegador y dispositivo.");f.append(label,area,actions,note);f.addEventListener("submit",e=>{e.preventDefault();try{const all=entries();all.unshift({id:Date.now(),date:new Date().toISOString(),category:categoryName,emotion:chosen.name,reflection:area.value.trim()});localStorage.setItem(key,JSON.stringify(all.slice(0,100)));done()}catch(err){note.textContent="No se pudo guardar. Revisa el almacenamiento disponible e inténtalo de nuevo."}});p.append(f);show(p);area.focus()}
    function done(){const p=el("section","diary-panel diary-done");p.append(el("div","done-symbol","✓"),el("h3","","Gracias por darte este momento."),el("p","","Has dedicado un espacio a reconocer lo que sientes. Puedes volver a escribir cuando lo necesites."),btn("Registrar otra emoción","diary-save",()=>{categoryName="";chosen=null;welcome()}),el("p","diary-local-note",`Entradas guardadas en este navegador: ${entries().length}`));show(p)}
    welcome();
  } else console.warn("No se encontró #diaryStage en el HTML.");
  // Mascota
  const puppy=$("#puppyAssistant"),bubble=$("#puppyBubble"),puppyText=$("#puppyMessage"),close=$("#puppyClose");
  const phrases=["¡Hola! Soy tu compañero de Mente Sana. 💗","Está bien sentir diferentes emociones. 🌈","No olvides darte un momento para descansar. ☁️","Cada pequeño paso también cuenta. ✨","No tienes que tener todo resuelto hoy. 💜","Hablar con alguien de confianza puede ayudarte. 🐾","Respira, ve a tu ritmo y recuerda cuidarte. 🌷","Pedir ayuda también es una forma de cuidarte. 💕"];
  let phrase=0;
  if(puppy&&bubble&&puppyText&&close){
    if(!bubble.hasAttribute("hidden")) bubble.hidden=true;
    const togglePuppy=(open)=>{
      bubble.hidden=!open;
      puppy.setAttribute("aria-expanded",String(open));
      if(open){puppyText.textContent=phrases[phrase%phrases.length];phrase++}
    };
    puppy.addEventListener("click",(event)=>{
      if(event.target===close) return;
      togglePuppy(bubble.hidden);
    });
    close.addEventListener("click",(event)=>{
      event.preventDefault();
      event.stopPropagation();
      togglePuppy(false);
    });
  }

  if(messages && messages.children.length===0){
    addMessage("¡Hola! 💚 Soy Mente Sana. Puedes contarme cómo te sientes, qué te preocupa o simplemente hablar un rato. No necesitas encontrar las palabras perfectas.", "bot", []);
    if(quick){
      quick.replaceChildren();
      ["Quiero hablar de mis emociones","Tengo estrés","No sé cómo me siento","Solo quiero hablar"].forEach(option=>{
        const b=document.createElement("button");
        b.type="button";b.textContent=option;b.dataset.reply=option;quick.appendChild(b);
      });
    }
  }

  console.log("Mente Sana: módulos inicializados correctamente.");

  if(input){
    input.addEventListener("keydown",event=>{
      if(event.key==="Enter" && !event.shiftKey){
        event.preventDefault();
        if(form) form.requestSubmit();
      }
    });
  }

})();
