/* Callan site: language selector (English / Português / Español).
   Translates menus, headings, buttons, home and sign-in screens. Lesson and exercise content stays in English.
   Every text is looked up by its exact wording, in any of the three languages, so it works on every page. */
(function(){
'use strict';
var LANGS=[['en','English'],['pt','Português'],['es','Español']];
var COURSE=window.BL_COURSE||{},UI=COURSE.uiLang||'en';
var KEY=COURSE.langKey||'callan-lang';
var D=[ /* [English, Português, Español] ; {0} {1} = values that stay as they are */
/* ---- sign in ---- */
["Game Mode", "Modo Jogo", "Modo Juego"],
["Prefer to play? Game Mode turns your lessons into a metro line: every station is a lesson, and every 4 lessons you reach a Review at a famous landmark.", "Prefere jogar? O Modo Jogo transforma suas lições em uma linha de metrô: cada estação é uma lição e, a cada 4 lições, você chega a uma Review em um ponto turístico famoso.", "¿Prefieres jugar? El Modo Juego convierte tus lecciones en una línea de metro: cada estación es una lección y cada 4 lecciones llegas a un repaso en un lugar famoso."],
["Questions come one at a time, with three lion lives, sounds and stars. Try one now.", "As perguntas vêm uma de cada vez, com três vidas de leão, sons e estrelas. Experimente uma agora.", "Las preguntas llegan de una en una, con tres vidas de león, sonidos y estrellas. Prueba una ahora."],
["\u2713 Correct! Right answers build combos and win stars.", "\u2713 Certo! Acertos formam combos e ganham estrelas.", "\u2713 ¡Correcto! Los aciertos forman combos y ganan estrellas."],
["\u2717 Not quite. You lose a lion life. Try again.", "\u2717 Ainda não. Você perde uma vida de leão. Tente de novo.", "\u2717 Todavía no. Pierdes una vida de león. Inténtalo de nuevo."],
["Activate Game Mode", "Ativar o Modo Jogo", "Activar el Modo Juego"],
["You can switch it any time in the menu on your picture.", "Você pode ligar e desligar quando quiser no menu da sua foto.", "Puedes activarlo o desactivarlo cuando quieras en el menú de tu foto."],
["Let’s get to know the app in 1 minute", "Vamos conhecer o app em 1 minuto", "Vamos a conocer la app en 1 minuto"],
["Hi! I am Leo", "Oi! Eu sou o Leo", "¡Hola! Soy Leo"],
["Welcome to Game Mode!", "Bem-vindo ao Modo Jogo!", "¡Bienvenido al Modo Juego!"],
["Here your lessons become a metro line. I will show you around in 30 seconds.", "Aqui as suas lições viram uma linha de metrô. Vou te mostrar tudo em 30 segundos.", "Aquí tus lecciones se convierten en una línea de metro. Te muestro todo en 30 segundos."],
["Three activities, three cities", "Três atividades, três cidades", "Tres actividades, tres ciudades"],
["Each activity is a metro line in a different city. Tap a card to change line.", "Cada atividade é uma linha de metrô numa cidade diferente. Toque num cartão para trocar de linha.", "Cada actividad es una línea de metro en una ciudad diferente. Toca una tarjeta para cambiar de línea."],
["Your next station", "Sua próxima estação", "Tu próxima estación"],
["The pulsing station is where you stopped. Tap it to see the exercise and start.", "A estação que pulsa é onde você parou. Toque nela para ver o exercício e começar.", "La estación que late es donde te quedaste. Tócala para ver el ejercicio y empezar."],
["Stars", "Estrelas", "Estrellas"],
["Each station gives up to 3 stars: 60% right = 2 stars, 90% = 3 stars. You can redo a station to get more.", "Cada estação vale até 3 estrelas: 60% de acertos = 2 estrelas, 90% = 3 estrelas. Você pode refazer uma estação para ganhar mais.", "Cada estación vale hasta 3 estrellas: 60% de aciertos = 2 estrellas, 90% = 3 estrellas. Puedes repetir una estación para ganar más."],
["Review stations", "Estações de revisão", "Estaciones de repaso"],
["Every 4 lessons there is a Review at a famous landmark, with questions from those lessons.", "A cada 4 lições há uma Revisão num ponto turístico famoso, com perguntas dessas lições.", "Cada 4 lecciones hay un Repaso en un lugar famoso, con preguntas de esas lecciones."],
["Back to the normal app", "Voltar ao app normal", "Volver a la app normal"],
["The red button takes you back to the normal app. You can turn Game Mode on again in the menu on your picture.", "O botão vermelho leva você de volta ao app normal. Você pode ligar o Modo Jogo de novo no menu da sua foto.", "El botón rojo te lleva de vuelta a la app normal. Puedes activar el Modo Juego otra vez en el menú de tu foto."],
["Your turn!", "Sua vez!", "¡Tu turno!"],
["During the practice I will give you tips at the right moment. To see this tour again, tap Profile and then Help.", "Durante a prática eu vou te dar dicas na hora certa. Para ver este tour de novo, toque em Perfil e depois em Ajuda.", "Durante la práctica te daré consejos en el momento justo. Para ver este tour otra vez, toca Perfil y luego Ayuda."],
["I am Britland’s mascot and I will show you the app in 1 minute. Tap Next to start.", "Sou o mascote da Britland e vou te mostrar o app em 1 minuto. Toque em Próximo para começar.", "Soy la mascota de Britland y te mostraré la app en 1 minuto. Toca Siguiente para empezar."],
["I will show where each feature is and what it does. Tap Next to start.", "Vou mostrar onde fica cada recurso e para que ele serve. Toque em Próximo para começar.", "Te mostraré dónde está cada función y para qué sirve. Toca Siguiente para empezar."],
["Your study streak", "Sua sequência de estudo", "Tu racha de estudio"],
["Studied today? The Lion lights up and your streak goes up. The more days in a row, the better.", "Estudou hoje? O Leão acende e a sequência sobe. Quanto mais dias seguidos, melhor.", "¿Estudiaste hoy? El León se enciende y tu racha sube. Cuantos más días seguidos, mejor."],
["Try it: tap the button below.", "Experimente: toque no botão abaixo.", "Pruébalo: toca el botón de abajo."],
["Study today", "Estudar hoje", "Estudiar hoy"],
["The Lion lit up! 1 day in a row.", "O Leão acendeu! 1 dia seguido.", "¡El León se encendió! 1 día seguido."],
["7 days in a row: the golden Lion", "7 dias seguidos: o Leão dourado", "7 días seguidos: el León dorado"],
["After a full week the Lion turns gold, glows and roars to celebrate. Then come more weeks, the month and the year.", "Ao completar uma semana, o Leão fica dourado, ganha um brilho e ruge para comemorar. Depois vêm as semanas seguintes, o mês e o ano.", "Al completar una semana, el León se vuelve dorado, brilla y ruge para celebrar. Después vienen más semanas, el mes y el año."],
["You have 1 freeze per week, so a missed day does not break your streak.", "Você tem 1 congelamento por semana para não perder a sequência se faltar um dia.", "Tienes 1 congelación por semana para no perder tu racha si faltas un día."],
["Reach 7 days", "Chegar a 7 dias", "Llegar a 7 días"],
["Week complete! 7 days in a row.", "Semana completa! 7 dias seguidos.", "¡Semana completa! 7 días seguidos."],
["Class ranking", "Ranking da turma", "Ranking de la clase"],
["See who is studying every day. Tap “Class ranking” to open the list. Your name appears highlighted.", "Veja quem está estudando todos os dias. Toque em “Ranking da turma” para abrir a lista. Seu nome aparece em destaque.", "Mira quién estudia todos los días. Toca “Ranking de la clase” para abrir la lista. Tu nombre aparece destacado."],
["This is your path for the day. The bar shows your progress and the Continue button goes straight to what is most behind.", "Aqui está o seu caminho do dia: a barra mostra o progresso e o botão Continuar leva direto ao que está mais atrasado.", "Este es tu camino del día: la barra muestra tu progreso y el botón Continuar va directo a lo más atrasado."],
["If you only do one kind of activity, the app warns you.", "Se você fizer só um tipo de atividade, o app avisa.", "Si haces solo un tipo de actividad, la app te avisa."],
["Read each lesson and listen to the audio. It also works offline after you open a lesson once.", "Leia o texto de cada lição e ouça o áudio. Funciona também sem internet depois que a lição foi aberta uma vez.", "Lee cada lección y escucha el audio. También funciona sin internet después de abrir la lección una vez."],
["Review exercises", "Exercícios de revisão", "Ejercicios de repaso"],
["Do the review exercises from the book. When you get one wrong, the app explains why.", "Faça os exercícios de revisão do livro. Quando errar, o app explica o porquê.", "Haz los ejercicios de repaso del libro. Cuando te equivocas, la app explica el porqué."],
["DELE", "DELE", "DELE"],
["Prepare for the DELE exam, levels A1 to C2.", "Prepare-se para o exame DELE, níveis A1 a C2.", "Prepárate para el examen DELE, niveles A1 a C2."],
["The three activities", "As três atividades", "Las tres actividades"],
["Always do all three: Lesson Checks (the questions from the book), Grammar Exercises and Workbook (pictures, matching, reading and dictation). When you get one wrong, the app explains why.", "Faça sempre as três: Lesson Checks (as perguntas do livro), Exercícios de Gramática e Workbook (figuras, ligar, leitura e ditado). Quando errar, o app explica o porquê.", "Haz siempre las tres: Lesson Checks (las preguntas del libro), Ejercicios de Gramática y Workbook (figuras, unir, lectura y dictado). Cuando te equivocas, la app explica el porqué."],
["When your teacher opens it, the exam appears here. It is only visible while it is open.", "Quando seu professor liberar, a prova aparece aqui. Ela só fica visível enquanto estiver aberta.", "Cuando tu profesor lo abra, el examen aparece aquí. Solo se ve mientras está abierto."],
["Your grades, exam history and payments are here. This is also where you turn on reminder notifications.", "Suas notas, o histórico de provas e os pagamentos ficam aqui. É também onde você ativa as notificações de lembrete.", "Tus notas, el historial de exámenes y los pagos están aquí. Aquí también activas las notificaciones de recordatorio."],
["The menu on your picture", "O menu da sua foto", "El menú de tu foto"],
["Tap your picture to change it, use dark mode, change the language, make the text larger, get help or sign out. To see this tour again, open Help.", "Toque na sua foto para trocar a foto, usar o modo escuro, mudar o idioma, aumentar o texto, pedir ajuda ou sair. Para rever este tour, abra Ajuda.", "Toca tu foto para cambiarla, usar el modo oscuro, cambiar el idioma, agrandar el texto, pedir ayuda o salir. Para ver este tour otra vez, abre Ayuda."],
["All set!", "Tudo pronto!", "¡Todo listo!"],
["Turn on notifications to get class reminders.", "Ative as notificações para receber lembretes das aulas.", "Activa las notificaciones para recibir recordatorios de clase."],
["Back", "Voltar", "Atrás"],
["Done", "Concluir", "Terminar"],
["See the tour", "Ver tour", "Ver tour"],
["Choose the correct word: Yo ___ estudiante.", "Escolha a palavra correta: Yo ___ estudiante.", "Elige la palabra correcta: Yo ___ estudiante."],

["Skip to content","Ir para o conteúdo","Ir al contenido"],
["Turn on notifications to get your class reminders.","Ative as notificações para receber os lembretes das aulas.","Activa las notificaciones para recibir los recordatorios de tus clases."],
["Turn on","Ativar","Activar"],
["Not now","Agora não","Ahora no"],
["Continue →","Continuar →","Continuar →"],
["Do not leave anything behind. Catch up on: {0}. Do these first.","Não deixe nada para trás. Coloque em dia: {0}. Faça estes primeiro.","No dejes nada atrás. Ponte al día con: {0}. Haz estos primero."],
["Do all three: Lesson Checks, Grammar and Workbook.","Faça os três: Lesson Checks, Grammar e Workbook.","Haz los tres: Lesson Checks, Gramática y Workbook."],
["Lesson Check · Lesson {0}","Lesson Check · Lição {0}","Lesson Check · Lección {0}"],
["Grammar Exercises · Lesson {0}","Exercícios de Gramática · Lição {0}","Ejercicios de Gramática · Lección {0}"],
["Workbook · Lesson {0}","Workbook · Lição {0}","Workbook · Lección {0}"],
["Turn on notifications","Ativar notificações","Activar notificaciones"],
["Notifications on ✓","Notificações ativadas ✓","Notificaciones activadas ✓"],
["This device cannot receive notifications here. Install the app first.","Este aparelho não recebe notificações aqui. Instale o app primeiro.","Este dispositivo no puede recibir notificaciones aquí. Instala primero la app."],
["On iPhone: tap Share, then “Add to Home Screen”, open the app from there and turn on notifications.","No iPhone: toque em Compartilhar, depois em “Adicionar à Tela de Início”, abra o app por lá e ative as notificações.","En iPhone: toca Compartir, luego “Añadir a pantalla de inicio”, abre la app desde ahí y activa las notificaciones."],
["Notifications are off. You can turn them on later in My Profile.","As notificações estão desativadas. Você pode ativá-las depois em Meu Perfil.","Las notificaciones están desactivadas. Puedes activarlas después en Mi perfil."],
["Try your first question","Tente sua primeira pergunta","Prueba tu primera pregunta"],
["Choose the correct word: I ___ a student.","Escolha a palavra correta: I ___ a student.","Elige la palabra correcta: I ___ a student."],
["Correct! Every Lesson Check works like this.","Correto! Todos os Lesson Checks funcionam assim.","¡Correcto! Todos los Lesson Checks funcionan así."],
["Not yet. Try again.","Ainda não. Tente de novo.","Todavía no. Inténtalo otra vez."],
["Go to Lesson 1","Ir para a Lição 1","Ir a la Lección 1"],
["Later","Depois","Más tarde"],
["What to do today","O que fazer hoje","Qué hacer hoy"],
["Three short steps for Lesson {0}.","Três passos curtos para a Lição {0}.","Tres pasos cortos para la Lección {0}."],
["Read Lesson {0} and listen to the audio","Leia a Lição {0} e ouça o áudio","Lee la Lección {0} y escucha el audio"],
["Do the Grammar Exercises","Faça os Exercícios de Gramática","Haz los Ejercicios de Gramática"],
["Lesson {0} Check","Lesson Check da Lição {0}","Lesson Check de la Lección {0}"],
["You are up to date","Você está em dia","Estás al día"],
["You finished every Lesson Check released so far. Ask your teacher for the next lessons.","Você concluiu todos os Lesson Checks liberados. Peça ao professor as próximas lições.","Has terminado todos los Lesson Checks disponibles. Pide a tu profesor las próximas lecciones."],
["Practise the Workbook","Pratique o Workbook","Practica el Workbook"],
["Progress · {0} / {1}","Progresso · {0} / {1}","Progreso · {0} / {1}"],
["Stage {0} progress · {1} / {2}","Progresso do Stage {0} · {1} / {2}","Progreso de la Etapa {0} · {1} / {2}"],
["Welcome to Britland Academy!","Bem-vindo à Britland Academy!","¡Bienvenido a Britland Academy!"],
["Your lessons are here: read the lesson text, listen to the audio and practise.","Suas lições estão aqui: leia o texto da lição, ouça o áudio e pratique.","Tus lecciones están aquí: lee el texto de la lección, escucha el audio y practica."],
["It takes only a few minutes a day.","Bastam poucos minutos por dia.","Solo necesitas unos minutos al día."],
["How to study","Como estudar","Cómo estudiar"],
["1. Read the lesson and listen to the audio.","1. Leia a lição e ouça o áudio.","1. Lee la lección y escucha el audio."],
["2. Do the Lesson Check and the exercises.","2. Faça o Lesson Check e os exercícios.","2. Haz el Lesson Check y los ejercicios."],
["3. Your teacher sees your progress and opens new lessons.","3. Seu professor vê seu progresso e libera novas lições.","3. Tu profesor ve tu progreso y abre nuevas lecciones."],
["Keep it close","Deixe à mão","Tenlo a mano"],
["Add Britland Academy to your home screen and turn on Notifications to get class reminders.","Adicione a Britland Academy à tela inicial e ative as Notificações para receber lembretes das aulas.","Añade Britland Academy a tu pantalla de inicio y activa las Notificaciones para recibir recordatorios de clase."],
["You can change this later in the menu on your picture.","Você pode mudar isso depois no menu da sua foto.","Puedes cambiarlo después en el menú de tu foto."],
["Let’s start","Vamos começar","Empecemos"],
["Next","Próximo","Siguiente"],
["Skip","Pular","Omitir"],
['Offline mode · your results will be sent when you are back online.','Modo offline · seus resultados serão enviados quando você voltar a ficar online.','Modo sin conexión · tus resultados se enviarán cuando vuelvas a tener conexión.'],
['Log in','Entrar','Entrar'],
['Sign in','Acesse sua conta','Iniciar sesión'],
['Access my dashboard →','Acessar meu painel →','Acceder al panel →'],
['name@example.com','exemplo@email.com','ejemplo@correo.com'],
['Your password','Sua senha','Tu contraseña'],
['Show password','Mostrar senha','Mostrar contraseña'],
['Hide password','Ocultar senha','Ocultar contraseña'],
["Create account","Criar conta","Crear cuenta"],
["Sign in or create account","Entrar ou criar conta","Inicia sesión o crea una cuenta"],
["My account","Minha conta","Mi cuenta"],
["Your grades and payments","Suas notas e pagamentos","Tus notas y pagos"],
["Stage Exam","Prova do Stage","Examen de la Etapa"],
["Your teacher has opened an exam for you","Seu professor liberou uma prova para você","Tu profesor ha abierto un examen para ti"],
["Grades","Notas","Notas"],
["Payments","Pagamentos","Pagos"],
["My grades","Minhas notas","Mis notas"],
["My payments","Meus pagamentos","Mis pagos"],
["Talk to the school","Falar com a escola","Hablar con la escuela"],
["Lesson Check average","Média dos Lesson Checks","Promedio de los Lesson Checks"],
["Last activity","Última atividade","Última actividad"],
["Days in a row","Dias seguidos","Días seguidos"],
["Language","Idioma","Idioma"],
["Activity per week","Atividade por semana","Actividad por semana"],
["−8 w","−8 sem","−8 sem"],
["now","agora","ahora"],
["Medals","Medalhas","Medallas"],
["Certificates","Certificados","Certificados"],
["Completed","Concluído em","Concluido el"],
["hours","horas","horas"],
["Your Stage certificate will appear here after your teacher approves it.","Seu certificado de Stage aparecerá aqui depois que o professor aprovar.","Tu certificado de Etapa aparecerá aquí cuando el profesor lo apruebe."],
["Receipts","Recibos","Recibos"],
["Forgot my password","Esqueci minha senha","Olvidé mi contraseña"],
["Recover password","Recuperar senha","Recuperar contraseña"],
["Type your e-mail. We will send a link so you can create a new password.","Digite seu e-mail. Enviaremos um link para você criar uma nova senha.","Escribe tu correo. Te enviaremos un enlace para crear una nueva contraseña."],
["Send link","Enviar link","Enviar enlace"],
["Wait a few minutes before asking for another link.","Aguarde alguns minutos antes de pedir outro link.","Espera unos minutos antes de pedir otro enlace."],
["If this e-mail has an account, we sent a link to create a new password.","Se esse e-mail tiver uma conta, enviamos um link para criar uma nova senha.","Si este correo tiene una cuenta, enviamos un enlace para crear una nueva contraseña."],
["Not there? Look in the spam folder too. The link works for 1 hour.","Não achou? Olhe também a caixa de spam. O link vale por 1 hora.","¿No lo ves? Revisa también la carpeta de spam. El enlace vale por 1 hora."],
["Back to sign in","Voltar para entrar","Volver a entrar"],
["Create new password","Criar nova senha","Crear nueva contraseña"],
["Choose a password with at least 6 characters.","Escolha uma senha com pelo menos 6 caracteres.","Elige una contraseña con al menos 6 caracteres."],
["New password","Nova senha","Nueva contraseña"],
["Repeat the new password","Repita a nova senha","Repite la nueva contraseña"],
["Save and sign in","Salvar e entrar","Guardar y entrar"],
["The two passwords are different.","As duas senhas são diferentes.","Las dos contraseñas son diferentes."],
["Choose a password different from the old one.","Escolha uma senha diferente da anterior.","Elige una contraseña diferente de la anterior."],
["Link expired","Link expirado","Enlace caducado"],
["This link is no longer valid. Ask for a new one.","Este link não vale mais. Peça um novo.","Este enlace ya no es válido. Pide uno nuevo."],
["Ask for a new link","Pedir um novo link","Pedir un enlace nuevo"],

["I've paid","Já paguei","Ya pagué"],
["Send to teacher","Enviar ao professor","Enviar al profesor"],
["Send again","Reenviar","Reenviar"],
["Sent, in review","Enviado, em análise","Enviado, en revisión"],
["Under review","Em análise","En revisión"],
["Study partner","Parceiro de estudo","Compañero de estudio"],
["Referral credit","Crédito de indicação","Crédito por recomendación"],
["Monthly fee","Mensalidade","Mensualidad"],

["Cancel","Cancelar","Cancelar"],
["Adjust your photo","Ajuste sua foto","Ajusta tu foto"],
["Drag to move. Pinch or use the slider to zoom.","Arraste para mover. Use dois dedos ou o controle para aproximar.","Arrastra para mover. Usa dos dedos o el control para acercar."],
["Zoom","Zoom","Zoom"],
["Rotate left","Girar à esquerda","Girar a la izquierda"],
["Rotate right","Girar à direita","Girar a la derecha"],
["Reset","Restaurar","Restablecer"],
["Preview","Prévia","Vista previa"],
["Your name","Seu nome","Tu nombre"],
["Save photo","Salvar foto","Guardar foto"],
["Other","Outro","Otro"],

["Next medal","Próxima medalha","Próxima medalla"],
["Progress by Stage","Progresso por Stage","Progreso por Etapa"],
["See all grades","Ver todas as notas","Ver todas las notas"],
["Payment history","Histórico de pagamentos","Historial de pagos"],
["First check","Primeiro check","Primer check"],
["10 checks","10 checks","10 checks"],
["Perfect score","Nota máxima","Nota perfecta"],
["7 days in a row","7 dias seguidos","7 días seguidos"],
["Stage finished","Stage concluído","Etapa terminada"],
["Workbook","Workbook","Workbook"],
["50 exercises","50 exercícios","50 ejercicios"],
["Top student","Aluno destaque","Alumno destacado"],
["Stage {0} · {1}%","Stage {0} · {1}%","Etapa {0} · {1}%"],
["Business · {0}%","Business · {0}%","Business · {0}%"],
["Last activity: {0}","Última atividade: {0}","Última actividad: {0}"],
["Plan","Plano","Plan"],
["Monthly amount","Valor mensal","Importe mensual"],
["Next renewal","Próxima renovação","Próxima renovación"],
["Next due date","Próximo vencimento","Próximo vencimiento"],
["Due today","Vence hoje","Vence hoy"],
["Due in 1 day","Vence em 1 dia","Vence en 1 día"],
["Due in {0} days","Vence em {0} dias","Vence en {0} días"],
["Overdue by 1 day","Atrasado há 1 dia","Atrasado 1 día"],
["Overdue by {0} days","Atrasado há {0} dias","Atrasado {0} días"],
["Manual","Manual","Manual"],
["Card · Stripe","Cartão · Stripe","Tarjeta · Stripe"],
["Subscription · Asaas","Assinatura · Asaas","Suscripción · Asaas"],
["Pending","Pendente","Pendiente"],
["Failed","Falhou","Fallido"],
["Refunded","Reembolsado","Reembolsado"],
["Canceled","Cancelado","Cancelado"],
["Invoice history","Histórico de faturas","Historial de facturas"],
["See all invoices","Ver todas as faturas","Ver todas las facturas"],
["Open invoice","Abrir fatura","Abrir factura"],
["Payment failed or overdue","Pagamento com falha ou atrasado","Pago fallido o atrasado"],
["Please update your payment method or talk to the school to avoid interruption of your classes.","Atualize sua forma de pagamento ou fale com a escola para não interromper suas aulas.","Actualiza tu forma de pago o habla con la escuela para no interrumpir tus clases."],
["Last payment confirmed","Último pagamento confirmado","Último pago confirmado"],
["Due day","Dia do vencimento","Día de vencimiento"],
["Active","Ativo","Activo"],
["Paused","Pausado","Pausado"],
["Next payment","Próximo pagamento","Próximo pago"],
["Overdue payment","Pagamento em atraso","Pago vencido"],
["Overdue","Em atraso","Vencido"],
["Open","Em aberto","Pendiente"],
["Paid","Pago","Pagado"],
["Due date","Vencimento","Vencimiento"],
["Amount","Valor","Importe"],
["Paid on","Pago em","Pagado el"],
["All paid. Thank you!","Tudo pago. Obrigado!","Todo pagado. ¡Gracias!"],
["No plan registered yet. If you think this is a mistake, contact the school.","Nenhum plano cadastrado ainda. Se achar que é um engano, fale com a escola.","Aún no hay un plan registrado. Si crees que es un error, habla con la escuela."],
["Your grades will appear here after your first Lesson Check or exercise.","Suas notas aparecerão aqui depois do seu primeiro Lesson Check ou exercício.","Tus notas aparecerán aquí después de tu primer Lesson Check o ejercicio."],
['Request access','Pedir acesso','Solicitar acceso'],
['Student Area - Teacher Paulo Cruz','Área do Aluno - Prof. Paulo Cruz','Área del Alumno - Prof. Paulo Cruz'],
['Callan Method · Teacher: Paulo S. Cruz','Método Callan · Professor: Paulo S. Cruz','Método Callan · Profesor: Paulo S. Cruz'],
['First time here? Fill in the form. Your teacher will approve your access.','Primeira vez aqui? Preencha o formulário. Seu professor vai aprovar o seu acesso.','¿Primera vez aquí? Rellena el formulario. Tu profesor aprobará tu acceso.'],
['Your name','Seu nome','Tu nombre'],['Date of birth','Data de nascimento','Fecha de nacimiento'],
['E-mail','E-mail','Correo electrónico'],
['Password','Senha','Contraseña'],
['Choose a password (at least 6 characters)','Escolha uma senha (mínimo de 6 caracteres)','Elige una contraseña (mínimo 6 caracteres)'],
['Send request','Enviar pedido','Enviar solicitud'],
['Loading…','Carregando…','Cargando…'],
['Please wait.','Aguarde um instante.','Espera un momento.'],
['Check your e-mail','Verifique seu e-mail','Revisa tu correo'],
['We sent a link to confirm your e-mail. After that, your teacher will approve your access.','Enviamos um link para confirmar seu e-mail. Depois disso, seu professor vai aprovar o seu acesso.','Enviamos un enlace para confirmar tu correo. Después, tu profesor aprobará tu acceso.'],
['Back','Voltar','Volver'],
['Why?','Por quê?','¿Por qué?'],
['Your path','Seu caminho','Tu camino'],
['Continue','Continuar','Continuar'],
['Stage completed','Stage concluído','Stage completado'],
['Review the lessons','Revisar as lições','Repasar las lecciones'],
['Go to the next Stage','Ir para o próximo Stage','Ir al siguiente Stage'],
['Back to the lessons','Voltar às lições','Volver a las lecciones'],
['Close','Fechar','Cerrar'],
['correct','de acertos','de aciertos'],
['Your Stages','Seus Stages','Tus Etapas'],
['You are in Stage {0} · {1} of 12 Stages completed','Você está no Stage {0} · {1} de 12 Stages concluídos','Estás en la Etapa {0} · {1} de 12 Etapas completadas'],
['Stage {0} · Lessons {1}–{2}','Etapa {0} · Lições {1}–{2}','Etapa {0} · Lecciones {1}–{2}'],
['{0} of {1} lessons completed','{0} de {1} lições concluídas','{0} de {1} lecciones completadas'],
['Completed','Concluído','Completado'],
['Stage {0} completed!','Stage {0} concluído!','¡Etapa {0} completada!'],
['Workbook: all sections done, average {0}%.','Workbook: todas as seções feitas, média de {0}%.','Workbook: todas las secciones hechas, promedio de {0}%.'],
['Lesson Checks: all checks done, average {0}%.','Lesson Checks: todos os checks feitos, média de {0}%.','Lesson Checks: todos los checks hechos, promedio de {0}%.'],
['Go to Stage {0} →','Ir para o Stage {0} →','Ir a la Etapa {0} →'],
['Sound on','Som ligado','Sonido activado'],
['Sound off','Som desligado','Sonido desactivado'],
["Student's Book · Stage {0} · Lessons {1}–{2}","Student's Book · Etapa {0} · Lições {1}–{2}","Student's Book · Etapa {0} · Lecciones {1}–{2}"],
['{0} of {1} exercises','{0} de {1} exercícios','{0} de {1} ejercicios'],
['{0} of {1} sections','{0} de {1} seções','{0} de {1} secciones'],
['{0} of {1} lessons checked','{0} de {1} lições verificadas','{0} de {1} lecciones verificadas'],
['{0} lessons released','{0} lições liberadas','{0} lecciones liberadas'],
['{0} lesson released','{0} lição liberada','{0} lección liberada'],
['Wrong e-mail or password.','E-mail ou senha incorretos.','Correo o contraseña incorrectos.'],
['This e-mail is already registered. Use "Log in".','Este e-mail já está cadastrado. Use "Entrar".','Este correo ya está registrado. Usa "Entrar".'],
['This e-mail is not confirmed yet. Ask your teacher.','Este e-mail ainda não foi confirmado. Fale com seu professor.','Este correo aún no está confirmado. Habla con tu profesor.'],
['Choose a longer password (at least 6 characters).','Escolha uma senha mais longa (mínimo de 6 caracteres).','Elige una contraseña más larga (mínimo 6 caracteres).'],
['Too many attempts. Wait a few minutes and try again.','Muitas tentativas. Espere alguns minutos e tente de novo.','Demasiados intentos. Espera unos minutos e inténtalo de nuevo.'],
['No connection. Check your internet and try again.','Sem conexão. Verifique a internet e tente de novo.','Sin conexión. Revisa tu internet e inténtalo de nuevo.'],
['Something went wrong. Try again.','Algo deu errado. Tente de novo.','Algo salió mal. Inténtalo de nuevo.'],
['Type your name.','Digite seu nome.','Escribe tu nombre.'],
['Type a valid e-mail.','Digite um e-mail válido.','Escribe un correo válido.'],
['The password needs at least 6 characters.','A senha precisa ter no mínimo 6 caracteres.','La contraseña necesita al menos 6 caracteres.'],
['Type your password.','Digite sua senha.','Escribe tu contraseña.'],
['Account not ready','Conta não está pronta','Cuenta no lista'],
['We could not read your account. Try again in a moment.','Não foi possível ler a sua conta. Tente de novo em instantes.','No pudimos leer tu cuenta. Inténtalo de nuevo en un momento.'],
['Try again','Tentar de novo','Intentar de nuevo'],
['Slow audio','Áudio lento','Audio lento'],['Listen and choose','Ouça e escolha','Escucha y elige'],['Short dictation','Ditado curto','Dictado corto'],['Numbers and times','Números e horas','Números y horas'],
['Sign out','Sair','Cerrar sesión'],
['My Profile','Meu perfil','Mi perfil'],['Change picture','Trocar foto','Cambiar foto'],['Dark mode','Modo escuro','Modo oscuro'],['Game mode','Modo jogo','Modo juego'],['Help','Ajuda','Ayuda'],
['Waiting for approval','Aguardando aprovação','Esperando aprobación'],
['Your request was sent, {0}. Your teacher needs to approve your access.','Seu pedido foi enviado, {0}. Seu professor precisa aprovar o seu acesso.','Tu solicitud fue enviada, {0}. Tu profesor debe aprobar tu acceso.'],
['Come back later and press "Check again".','Volte mais tarde e toque em "Verificar de novo".','Vuelve más tarde y pulsa "Verificar de nuevo".'],
['Check again','Verificar de novo','Verificar de nuevo'],
['Access closed','Acesso encerrado','Acceso cerrado'],
['Your access is not active. Talk to your teacher.','Seu acesso não está ativo. Fale com seu professor.','Tu acceso no está activo. Habla con tu profesor.'],
['Teachers only','Somente professor','Solo profesor'],
['This page is for the teacher.','Esta página é do professor.','Esta página es para el profesor.'],
['No lessons yet','Nenhuma lição ainda','Aún no hay lecciones'],
['Your access is approved, but no lesson has been released to you yet. Talk to your teacher.','Seu acesso foi aprovado, mas nenhuma lição foi liberada para você ainda. Fale com seu professor.','Tu acceso fue aprobado, pero aún no se te ha liberado ninguna lección. Habla con tu profesor.'],
['Could not load','Não foi possível carregar','No se pudo cargar'],
['No connection','Sem conexão','Sin conexión'],
['Could not load the sign-in system. Check your internet and reload the page.','Não foi possível carregar o sistema de acesso. Verifique a internet e recarregue a página.','No se pudo cargar el sistema de acceso. Revisa tu internet y recarga la página.'],
['Reload','Recarregar','Recargar'],
/* ---- top bar ---- */
['Signed in:','Conectado:','Sesión iniciada:'],
['Home','Início','Inicio'],
['Ambassador','Embaixador','Embajador'],['Invite friends, earn a month','Convide amigos, ganhe um mês','Invita a tus amigos, gana un mes'],['Privacy','Privacidade','Privacidad'],['Spanish app','App em espanhol','App en español'],
['English app','App em inglês','App en inglés'],
['Teacher panel','Painel do professor','Panel del profesor'],
['Text size {0}/{1}','Tamanho do texto {0}/{1}','Tamaño del texto {0}/{1}'],
['Smaller text','Texto menor','Texto más pequeño'],
['Larger text','Texto maior','Texto más grande'],
['Normal text size','Tamanho normal do texto','Tamaño normal del texto'],
['Text size','Tamanho do texto','Tamaño del texto'],
['☀ Light mode','☀ Modo claro','☀ Modo claro'],
['☾ Dark mode','☾ Modo escuro','☾ Modo oscuro'],
['Switch to light mode','Mudar para o modo claro','Cambiar al modo claro'],
['Switch to dark mode','Mudar para o modo escuro','Cambiar al modo oscuro'],
['Language','Idioma','Idioma'],
/* ---- home ---- */
['Callan English','Callan English','Callan English'],
['Callan English · Third Edition','Callan English · Terceira Edição','Callan English · Tercera Edición'],
['Teacher:','Professor:','Profesor:'],
['Teacher: {0}','Professor: {0}','Profesor: {0}'],
['Welcome','Bem-vindo','Bienvenido'],
['Welcome back','Bem-vindo de volta','Bienvenido de nuevo'],
['Welcome back, {0}','Bem-vindo de volta, {0}','Bienvenido de nuevo, {0}'],
['Choose an activity.','Escolha uma atividade.','Elige una actividad.'],
['Continue where you stopped','Continue de onde parou','Continúa donde lo dejaste'],
['Continue →','Continuar →','Continuar →'],
['lessons available','lições disponíveis','lecciones disponibles'],
['Lesson Checks done','Lesson Checks feitos','Lesson Checks hechos'],
['average score','nota média','nota media'],
['Lessons','Lições','Lecciones'],
['Read each lesson and listen to the audio','Leia cada lição e ouça o áudio','Lee cada lección y escucha el audio'],
['Exercises','Exercícios','Ejercicios'],
['Questions and answers in the Callan style','Perguntas e respostas no estilo Callan','Preguntas y respuestas al estilo Callan'],
['Workbook','Workbook','Workbook'],
['Pictures, matching, reading and dictation','Imagens, associação, leitura e ditado','Imágenes, emparejar, lectura y dictado'],
['Lesson Checks','Lesson Checks','Lesson Checks'],
['Answer the questions from the book','Responda às perguntas do livro','Responde las preguntas del libro'],
['Lesson Checks done','Lesson Checks feitos','Lesson Checks hechos'],
['Stage {0} · Lesson {1} Check','Etapa {0} · Lição {1} Check','Etapa {0} · Lección {1} Check'],
/* ---- page headers ---- */
['Third Edition','Terceira Edição','Tercera Edición'],
['Lessons · Britland Academy','Lições · Britland Academy','Lecciones · Britland Academy'],
['Lesson Checks · Britland Academy','Lesson Checks · Britland Academy','Lesson Checks · Britland Academy'],
['Exercises · Britland Academy','Exercícios · Britland Academy','Ejercicios · Britland Academy'],
['Workbook · Britland Academy','Workbook · Britland Academy','Workbook · Britland Academy'],
['Placement test · Britland Academy','Teste de nível · Britland Academy','Prueba de nivel · Britland Academy'],
['Teacher panel · Britland Academy','Painel do professor · Britland Academy','Panel del profesor · Britland Academy'],
['Callan Lessons','Callan · Lições','Callan · Lecciones'],
['Callan Lesson Checks','Callan · Lesson Checks','Callan · Lesson Checks'],
['Callan Exercises','Callan · Exercícios','Callan · Ejercicios'],
['Callan Workbook','Callan · Workbook','Callan · Workbook'],
['Choose a Stage and a lesson. Listen to the audio and read the lesson, as in the book.','Escolha uma etapa e uma lição. Ouça o áudio e leia a lição, como no livro.','Elige una etapa y una lección. Escucha el audio y lee la lección, como en el libro.'],
['Take the Lesson Check for each lesson, with the same questions as in the book.','Faça o Lesson Check de cada lição, com as mesmas perguntas do livro.','Haz el Lesson Check de cada lección, con las mismas preguntas del libro.'],
['Grammar Exercises','Exercícios de gramática','Ejercicios de gramática'],
['Callan for Business','Callan for Business','Callan for Business'],
['Business · Lessons','Business · Lições','Business · Lecciones'],
["Student's Book text, lesson audio and dictations","Texto do Student's Book, áudio das lições e ditados","Texto del Student's Book, audio de las lecciones y dictados"],
['Business · Lesson Checks','Business · Lesson Checks','Business · Lesson Checks'],
['Check what you learnt in each lesson','Verifique o que aprendeu em cada lição','Comprueba lo que aprendiste en cada lección'],
['Business · Grammar Exercises','Business · Exercícios de gramática','Business · Ejercicios de gramática'],
['Practise the grammar with business vocabulary','Pratique a gramática com vocabulário de negócios','Practica la gramática con vocabulario de negocios'],
['Practise the grammar of each lesson','Pratique a gramática de cada lição','Practica la gramática de cada lección'],
['Grammar Summary','Resumo de gramática','Resumen de gramática'],
['All the grammar notes of this stage in one place. Tap a lesson number to open its exercises.','Todas as notas de gramática deste estágio em um só lugar. Toque no número de uma lição para abrir os exercícios.','Todas las notas de gramática de esta etapa en un solo lugar. Toca el número de una lección para abrir los ejercicios.'],
['Back to the exercises','Voltar aos exercícios','Volver a los ejercicios'],
['Search a grammar point','Buscar um ponto de gramática','Buscar un punto de gramática'],
['Print / save as PDF','Imprimir / salvar em PDF','Imprimir / guardar en PDF'],
['Lessons:','Lições:','Lecciones:'],
['No grammar notes found.','Nenhuma nota de gramática encontrada.','No se encontraron notas de gramática.'],
['all the grammar notes of this stage on one page.','todas as notas de gramática deste estágio em uma só página.','todas las notas de gramática de esta etapa en una sola página.'],
['Practise the grammar of each lesson. Read the grammar note, then do the exercises. Each lesson uses only the vocabulary already taught.','Pratique a gramática de cada lição. Leia a nota de gramática e faça os exercícios. Cada lição usa só o vocabulário já ensinado.','Practica la gramática de cada lección. Lee la nota de gramática y haz los ejercicios. Cada lección usa solo el vocabulario ya enseñado.'],
['How it works:','Como funciona:','Cómo funciona:'],
['read the grammar note at the top of the lesson, then do the two exercises. Press the button under the exercises to see your score. If you make a mistake, press Why? to read the explanation.','leia a nota de gramática no topo da lição e faça os dois exercícios. Toque no botão abaixo dos exercícios para ver sua nota. Se errar, toque em Why? para ler a explicação.','lee la nota de gramática al principio de la lección y haz los dos ejercicios. Pulsa el botón bajo los ejercicios para ver tu nota. Si te equivocas, pulsa Why? para leer la explicación.'],
['Choose, complete, correct or build the sentence.','Escolha, complete, corrija ou monte a frase.','Elige, completa, corrige o construye la frase.'],
['Extra Exercises: Questions and Answers','Exercícios extras: perguntas e respostas','Ejercicios extra: preguntas y respuestas'],
['Practise with Callan Method questions. Each lesson uses only the vocabulary already taught.','Pratique com perguntas do Método Callan. Cada lição usa só o vocabulário já ensinado.','Practica con preguntas del Método Callan. Cada lección usa solo el vocabulario ya enseñado.'],
['Pictures, matching, reading and dictation for each lesson. Four short sections per lesson.','Imagens, associação, leitura e ditado para cada lição. Quatro seções curtas por lição.','Imágenes, emparejar, lectura y dictado para cada lección. Cuatro secciones cortas por lección.'],
['How to answer:','Como responder:','Cómo responder:'],
['choose A, B or C; choose one word from the list; choose Yes or No; or say if a sentence is right or wrong. Then press Check. Each Lesson Check opens only after the previous one.','escolha A, B ou C; escolha uma palavra da lista; escolha Yes ou No; ou diga se uma frase está certa ou errada. Depois toque em Check. Cada Lesson Check só abre depois do anterior.','elige A, B o C; elige una palabra de la lista; elige Yes o No; o di si una frase es correcta o incorrecta. Luego pulsa Check. Cada Lesson Check se abre solo después del anterior.'],
['Callan rule:','Regra Callan:','Regla Callan:'],
['always answer with a full sentence that repeats the words of the question. One-word answers do not count.','responda sempre com uma frase completa que repita as palavras da pergunta. Respostas de uma palavra não valem.','responde siempre con una frase completa que repita las palabras de la pregunta. Las respuestas de una palabra no cuentan.'],
['Your last score could not be saved. Check your internet connection and try again.','Sua última nota não pôde ser salva. Verifique a internet e tente de novo.','Tu última nota no pudo guardarse. Revisa tu conexión a internet e inténtalo de nuevo.'],
['Student:','Aluno:','Alumno:'],
['The order of the options changes at every attempt.','A ordem das opções muda a cada tentativa.','El orden de las opciones cambia en cada intento.'],
['Dictation uses your browser voice. Turn the sound on.','O ditado usa a voz do seu navegador. Ligue o som.','El dictado usa la voz de tu navegador. Activa el sonido.'],
['Callan English · Lesson Checks · {0}','Callan English · Lesson Checks · {0}','Callan English · Lesson Checks · {0}'],
/* ---- navigation ---- */
['Stage','Etapa','Etapa'],
['Stages','Etapas','Etapas'],
['Stage {0}','Etapa {0}','Etapa {0}'],
['Lesson','Lição','Lección'],
['Lesson {0}','Lição {0}','Lección {0}'],
['← Previous','← Anterior','← Anterior'],
['Next →','Próxima →','Siguiente →'],
['← Back to the start page','← Voltar à página inicial','← Volver a la página de inicio'],
['Check to unlock Lesson {0}','Faça o Check para liberar a Lição {0}','Haz el Check para desbloquear la Lección {0}'],
['History','Histórico','Historial'],
/* ---- admin ---- */
['Painel do professor','Painel do professor','Panel del profesor'],
['Callan Method · Third Edition','Método Callan · Terceira Edição','Método Callan · Tercera Edición'],
['Teacher panel','Painel do professor','Panel del profesor'],
['Access requests','Pedidos de acesso','Solicitudes de acceso'],
['Students and lesson release','Alunos e liberação das lições','Alumnos y liberación de lecciones'],
['"Released up to" is the number of the last Lesson the student can open (0 to 206). It applies to text, audio, Lesson Checks and exercises.','"Liberado até" é o número da última Lição que o aluno pode abrir (0 a 206). Vale para texto, áudio, Lesson Checks e exercícios.','"Liberado hasta" es el número de la última Lección que el alumno puede abrir (0 a 206). Vale para texto, audio, Lesson Checks y ejercicios.'],
['Release up to Lesson','Liberar até a Lição','Liberar hasta la Lección'],
['Apply to all approved students','Aplicar a todos os alunos aprovados','Aplicar a todos los alumnos aprobados'],
['Block closes access immediately (audio already opened may play for up to 2 hours). To delete an account for good: Supabase, Authentication, Users, Delete.','Bloquear fecha o acesso na hora (o áudio já aberto pode tocar por até 2 horas). Para apagar uma conta de vez: Supabase, Authentication, Users, Delete.','Bloquear cierra el acceso al instante (el audio ya abierto puede sonar hasta 2 horas). Para borrar una cuenta definitivamente: Supabase, Authentication, Users, Delete.'],
['Scores','Notas','Notas'],
['Export all attempts (CSV)','Exportar todas as tentativas (CSV)','Exportar todos los intentos (CSV)'],
['Choose the Stage to see its lessons. Each cell shows the student’s best score in the lesson (points / total). Green: 80% or more. Yellow: 50% to 79%. Red: below 50%.','Escolha a etapa para ver as lições dela. Cada célula mostra a melhor nota do aluno na lição (pontos / total). Verde: 80% ou mais. Amarelo: 50% a 79%. Vermelho: abaixo de 50%.','Elige la etapa para ver sus lecciones. Cada celda muestra la mejor nota del alumno en la lección (puntos / total). Verde: 80% o más. Amarillo: 50% a 79%. Rojo: menos de 50%.'],
['Details for one student','Detalhe de um aluno','Detalle de un alumno'],
['Content (text, checks and exercises)','Conteúdo (texto, checks e exercícios)','Contenido (texto, checks y ejercicios)'],
['Import content.json','Importar content.json','Importar content.json'],
['Importing again replaces the existing content with the same lesson number.','Importar de novo substitui o conteúdo existente com o mesmo número de lição.','Importar de nuevo reemplaza el contenido existente con el mismo número de lección.'],
['Audio files (MP3)','Áudios (MP3)','Audios (MP3)'],
['Upload audio files','Enviar áudios','Subir audios'],
['Choose several files at once (Ctrl+A in the folder). The names must stay as they are:','Escolha vários arquivos de uma vez (Ctrl+A na pasta). Os nomes devem ser como já estão:','Elige varios archivos a la vez (Ctrl+A en la carpeta). Los nombres deben quedar como están:'],
['. The site sorts them into the right folders by itself.','. O site organiza nas pastas certas sozinho.','. El sitio los organiza en las carpetas correctas por sí solo.'],
['Name','Nome','Nombre'],
['Student','Aluno','Alumno'],
['Status','Situação','Estado'],
['Released up to','Liberado até','Liberado hasta'],
['Action','Ação','Acción'],
['Requested on','Pedido em','Solicitado el'],
['Approve','Aprovar','Aprobar'],
['Decline','Recusar','Rechazar'],
['Block','Bloquear','Bloquear'],
['Reactivate','Reativar','Reactivar'],
['Approved','Aprovado','Aprobado'],
['Pending','Pendente','Pendiente'],
['Blocked','Bloqueado','Bloqueado'],
['No pending requests.','Nenhum pedido pendente.','Ninguna solicitud pendiente.'],
['No students yet.','Nenhum aluno ainda.','Ningún alumno todavía.'],
['No attempts yet.','Sem tentativas ainda.','Aún no hay intentos.'],
['Average','Média','Promedio'],
['Type','Tipo','Tipo'],
['Date','Data','Fecha'],
['Score','Nota','Nota'],
['Points','Pontos','Puntos'],
['Percentage','Percentual','Porcentaje'],
['Total','Total','Total'],
['Access requests ({0})','Pedidos de acesso ({0})','Solicitudes de acceso ({0})','Pedidos de acesso ({0})'],
['Stage {0} (Lessons {1} to {2})','Etapa {0} (Lições {1} a {2})','Etapa {0} (Lecciones {1} a {2})','Stage {0} (Lessons {1} a {2})'],
['Save','Salvar','Guardar'],
['(no name)','(sem nome)','(sin nombre)'],
['Released up to Lesson','Liberado até a Lição','Liberado hasta la Lección','Liberado até a Lesson'],
['On the server now: {0} lessons (text), {1} Lesson Checks, {2} exercise sets.','No servidor agora: {0} lições (texto), {1} Lesson Checks, {2} conjuntos de exercícios.','En el servidor ahora: {0} lecciones (texto), {1} Lesson Checks, {2} conjuntos de ejercicios.','No servidor agora: {0} lessons (texto), {1} Lesson Checks, {2} conjuntos de exercícios.'],
['On the server now: {0} audio files.','No servidor agora: {0} arquivos de áudio.','En el servidor ahora: {0} archivos de audio.'],
['Lesson audio','Áudios das lições','Audios de las lecciones','Áudios das lessons'],
['Dictations','Ditados','Dictados'],
['Done: approved students released up to Lesson {0}.','Pronto: alunos aprovados liberados até a Lição {0}.','Listo: alumnos aprobados liberados hasta la Lección {0}.','Pronto: alunos aprovados liberados até a Lesson {0}.'],
['Done: {0} items imported.','Pronto: {0} itens importados.','Listo: {0} elementos importados.'],
['Choose the content.json file.','Escolha o arquivo content.json.','Elige el archivo content.json.'],
['Choose the MP3 files.','Escolha os arquivos MP3.','Elige los archivos MP3.'],
['Uploading\u2026 {0} of {1}','Enviando\u2026 {0} de {1}','Subiendo\u2026 {0} de {1}'],
['Uploading {0} of {1}: {2}','Enviando {0} de {1}: {2}','Subiendo {0} de {1}: {2}'],
['Error: {0}','Erro: {0}','Error: {0}'],
['Error saving: {0}','Erro ao salvar: {0}','Error al guardar: {0}'],
['Error loading: {0}','Erro ao carregar: {0}','Error al cargar: {0}'],
['Exercise','Exercicio','Ejercicio'],
['My history','Meu histórico','Mi historial'],
['Stage {0} \u00b7 Third Edition','Etapa {0} \u00b7 Terceira Edição','Etapa {0} \u00b7 Tercera Edición'],
['Stages {0} to {1} \u00b7 Third Edition','Etapas {0} a {1} \u00b7 Terceira Edição','Etapas {0} a {1} \u00b7 Tercera Edición'],
['Placement test results','Resultados do teste de nível','Resultados de la prueba de nivel'],
['Public link to give to prospective students (no login needed):','Link público para passar a possíveis alunos (sem login):','Enlace público para dar a posibles alumnos (sin iniciar sesión):'],
['Contact','Contato','Contacto'],
['English level','Nível de inglês','Nivel de inglés'],
['Delete','Apagar','Borrar'],
['Confirm?','Confirmar?','¿Confirmar?'],
['No results yet.','Nenhum resultado ainda.','Aún no hay resultados.'],
['Accredited Callan Method school','Escola credenciada pelo Método Callan','Escuela acreditada del Método Callan'],
['Take the free placement test','Faça o teste de nível gratuito','Haz la prueba de nivel gratuita'],
['Take the free placement test','Faça o teste de nível gratuito','Haz la prueba de nivel gratuita'],
['Find your level (A1 to C2) and your Callan Stage','Descubra seu nível (A1 a C2) e sua etapa Callan','Descubre tu nivel (A1 a C2) y tu etapa Callan'],
['Placement test','Teste de nível','Prueba de nivel'],
['Placement test','Teste de nível','Prueba de nivel'],
['Find the best Stage for you. It takes about 10 minutes.','Descubra a melhor etapa para você. Leva cerca de 10 minutos.','Descubre la mejor etapa para ti. Lleva unos 10 minutos.'],
['Answer the questions to find the best Stage for you. Choose "I don\'t know" if you are not sure: do not guess.','Responda às perguntas para descobrir a melhor etapa para você. Escolha "Não sei" se não tiver certeza: não chute.','Responde las preguntas para descubrir la mejor etapa para ti. Elige "No lo sé" si no estás seguro: no adivines.'],
['This test is in English. The questions get harder step by step. The test stops when the questions become too difficult for you.','Este teste é em inglês. As perguntas ficam mais difíceis aos poucos. O teste termina quando as perguntas ficarem difíceis demais para você.','Esta prueba es en inglés. Las preguntas se vuelven más difíciles poco a poco. La prueba termina cuando las preguntas sean demasiado difíciles para ti.'],
['Your name and contact are saved only so that your teacher can talk to you about your level.','Seu nome e contato são guardados só para que seu professor possa conversar com você sobre o seu nível.','Tu nombre y contacto se guardan solo para que tu profesor pueda hablar contigo sobre tu nivel.'],
['WhatsApp or e-mail','WhatsApp ou e-mail','WhatsApp o correo electrónico'],
['Start the test','Começar o teste','Empezar la prueba'],
['Question {0}','Pergunta {0}','Pregunta {0}'],
['Listen','Ouvir','Escuchar'],
['\u25B6 Listen','\u25B6 Ouvir','\u25B6 Escuchar'],
['\u25B6 Slowly','\u25B6 Devagar','\u25B6 Despacio'],
["I don't know",'Não sei','No lo sé'],
['Next','Próxima','Siguiente'],
['Slowly','Devagar','Despacio'],
['Challenge','Desafio','Desafío'],
['questions to go further','perguntas para ir mais longe','preguntas para llegar más lejos'],
['You are doing well. Ready for one more challenge?','Você está indo bem. Vamos a mais um desafio?','¡Vas muy bien! ¿Vamos con un desafío más?'],
["Let's go",'Vamos lá','Vamos'],
['Listen and write the word.','Ouça e escreva a palavra.','Escucha y escribe la palabra.'],
['Word {0} of {1}','Palavra {0} de {1}','Palabra {0} de {1}'],
['You can listen as many times as you like.','Pode ouvir quantas vezes quiser.','Puedes escuchar las veces que quieras.'],
['If you have not seen it yet, leave it blank.','Se ainda não viu, deixe em branco.','Si aún no la viste, déjala en blanco.'],
['Discover how far your {0} already goes','Descubra até onde o seu {0} já chega','Descubre hasta dónde llega ya tu {0}'],
['In about 10 minutes you will see what you already know and where to start.','Em cerca de 10 minutos você vê o que já sabe e por onde começar.','En unos 10 minutos ves lo que ya sabes y por dónde empezar.'],
['10 minutes for your level map','10 minutos para o seu mapa de nível','10 minutos para tu mapa de nivel'],
['Questions that follow your pace','Perguntas que acompanham o seu ritmo','Preguntas que siguen tu ritmo'],
['With audio: use headphones for the best experience','Com áudio: use fones para a melhor experiência','Con audio: usa auriculares para la mejor experiencia'],
['If you have not seen something yet, choose "Not seen yet". That makes your plan more accurate.','Se ainda não viu algum assunto, escolha "Ainda não vi". Assim o seu plano fica mais preciso.','Si aún no viste algo, elige "Aún no lo vi". Así tu plan queda más preciso.'],
['Your contact is only used so that teacher Paulo can show you the best path.','Seu contato serve só para o professor Paulo te mostrar o melhor caminho.','Tu contacto solo sirve para que el profesor Paulo te muestre el mejor camino.'],
['I want to find out','Quero descobrir','Quiero descubrirlo'],
['Not seen yet','Ainda não vi','Aún no lo vi'],
['Start at:','Comece em:','Empieza en:'],
['Beginner','Iniciante','Principiante'],['Elementary','Básico','Básico'],['Intermediate','Intermediário','Intermedio'],['Upper intermediate','Intermediário avançado','Intermedio alto'],['Advanced','Avançado','Avanzado'],['Proficient','Proficiente','Competente'],
['You can already introduce yourself and understand everyday phrases.','Você já se apresenta e entende frases do dia a dia.','Ya te presentas y entiendes frases de cada día.'],
['You can already talk about your routine and handle simple situations.','Você já fala da sua rotina e resolve situações simples.','Ya hablas de tu rutina y resuelves situaciones sencillas.'],
['You can already chat about travel, work and opinions.','Você já conversa sobre viagens, trabalho e opiniões.','Ya conversas sobre viajes, trabajo y opiniones.'],
['You can already follow complex ideas and express yourself with confidence.','Você já acompanha ideias complexas e se expressa com confiança.','Ya sigues ideas complejas y te expresas con confianza.'],
['You can already express yourself fluently and with precision.','Você já se expressa com fluência e precisão.','Ya te expresas con fluidez y precisión.'],
['You can already use the language almost like a native speaker.','Você já usa o idioma quase como um nativo.','Ya usas el idioma casi como un nativo.'],
['You are here','Você está aqui','Estás aquí'],
['Next step','Próximo passo','Próximo paso'],
['Build your study plan, the right way for your level.','Montar o seu plano de estudos, do jeito certo para o seu nível.','Montar tu plan de estudios, a la medida de tu nivel.'],
['Talk to the school','Falar com a escola','Hablar con la escuela'],
['You already took this test in the last 7 days. To take it again, talk to the school.','Você já fez este teste nos últimos 7 dias. Para refazer, fale com a escola.','Ya hiciste esta prueba en los últimos 7 días. Para repetirla, habla con la escuela.'],
['Final challenge','Desafio final','Desafío final'],
['Speak for 20 to 40 seconds, as in a real conversation.','Fale por 20 a 40 segundos, como em uma conversa de verdade.','Habla de 20 a 40 segundos, como en una conversación real.'],
['Record','Gravar','Grabar'],
['Stop','Parar','Parar'],
['Analyzing your answer…','Analisando a sua resposta…','Analizando tu respuesta…'],
['Skip this step','Pular esta etapa','Saltar este paso'],
['Try to speak a little longer.','Tente falar um pouquinho mais.','Intenta hablar un poco más.'],
['The microphone could not be used. You can skip this step.','Não foi possível usar o microfone. Você pode pular esta etapa.','No se pudo usar el micrófono. Puedes saltar este paso.'],
['Hello! My name is {0}. I took the placement test and my level is {1}. I would like to build my study plan.','Olá! Meu nome é {0}. Fiz o teste de nível e o meu nível é {1}. Quero montar o meu plano de estudos.','¡Hola! Me llamo {0}. Hice la prueba de nivel y mi nivel es {1}. Quiero montar mi plan de estudios.'],
['Your result','Seu resultado','Tu resultado'],
['Your English level (approximate):','Seu nível de inglês (aproximado):','Tu nivel de inglés (aproximado):'],
['Suggested Stage:','Etapa sugerida:','Etapa sugerida:'],
['Suggested Callan Stage:','Etapa Callan sugerida:','Etapa Callan sugerida:'],
['Lessons {0} to {1}','Lições {0} a {1}','Lecciones {0} a {1}'],
['Score: {0}','Pontuação: {0}','Puntuación: {0}'],
['Your teacher, Paulo S. Cruz, will confirm your level. Talk to him to start your classes.','Seu professor, Paulo S. Cruz, vai confirmar o seu nível. Fale com ele para começar as aulas.','Tu profesor, Paulo S. Cruz, confirmará tu nivel. Habla con él para empezar las clases.'],
['Type your WhatsApp or e-mail.','Digite seu WhatsApp ou e-mail.','Escribe tu WhatsApp o correo electrónico.'],
['Choose an answer.','Escolha uma resposta.','Elige una respuesta.'],
['Your result was sent to your teacher.','Seu resultado foi enviado ao seu professor.','Tu resultado fue enviado a tu profesor.'],
['Your result could not be sent to your teacher. Take a screenshot of this page and send it to him.','Não foi possível enviar seu resultado ao professor. Tire uma captura de tela desta página e envie a ele.','No se pudo enviar tu resultado al profesor. Haz una captura de pantalla de esta página y envíasela.'],
['Printing is not allowed. Use the lessons on the site.','Não é permitido imprimir. Use as lições no site.','No se permite imprimir. Usa las lecciones en el sitio.'],
['I want to learn...','Eu quero aprender...','Quiero aprender...'],
['Change language','Trocar de idioma','Cambiar de idioma'],
['Answer the questions to find the best level for you. Choose "I don\'t know" if you are not sure: do not guess.','Responda às perguntas para descobrir o melhor nível para você. Escolha "Não sei" se não tiver certeza: não chute.','Responde a las preguntas para descubrir el mejor nivel para ti. Elige "No lo sé" si no estás seguro: no adivines.'],
['This test is in {0}. The questions get harder step by step. The test stops when the questions become too difficult for you.','Este teste é em {0}. As perguntas ficam mais difíceis aos poucos. O teste termina quando as perguntas ficarem difíceis demais para você.','Esta prueba es en {0}. Las preguntas se hacen más difíciles poco a poco. La prueba termina cuando las preguntas sean demasiado difíciles para ti.'],
['Your {0} level (approximate):','Seu nível de {0} (aproximado):','Tu nivel de {0} (aproximado):'],
['Stage {0}','Etapa {0}','Etapa {0}'],
['Talk to us to start at {0}.','Fale com a gente para começar na {0}.','Habla con nosotros para empezar en la {0}.'],
['Talk to us to start your classes.','Fale com a gente para começar suas aulas.','Habla con nosotros para empezar tus clases.'],
['Your teacher, Paulo S. Cruz, will confirm your level.','Seu professor, Paulo S. Cruz, vai confirmar o seu nível.','Tu profesor, Paulo S. Cruz, confirmará tu nivel.'],
['Find your level. It takes about 10 minutes.','Descubra o seu nível. Leva cerca de 10 minutos.','Descubre tu nivel. Lleva unos 10 minutos.'],
['Congratulations! 🎉 You finished the test and you already have a base to build on. The hardest part is starting, and you have started.','Parabéns! 🎉 Você terminou o teste e já tem uma base para construir. O mais difícil é começar, e você começou.','¡Felicidades! 🎉 Terminaste la prueba y ya tienes una base sobre la que construir. Lo más difícil es empezar, y ya empezaste.'],
['Well done! 👏 You already communicate in everyday situations and have a good base. With a little guided practice, your fluency will grow fast.','Muito bem! 👏 Você já se comunica em situações do dia a dia e tem uma boa base. Com um pouco de prática orientada, sua fluência vai crescer rápido.','¡Muy bien! 👏 Ya te comunicas en situaciones cotidianas y tienes una buena base. Con un poco de práctica guiada, tu fluidez crecerá rápido.'],
['Excellent result! 🌟 You understand and express yourself with confidence. The next step is gaining precision and naturalness.','Excelente resultado! 🌟 Você entende e se expressa com confiança. O próximo passo é ganhar precisão e naturalidade.','¡Excelente resultado! 🌟 Entiendes y te expresas con confianza. El siguiente paso es ganar precisión y naturalidad.'],
['Impressive! 🏆 You have a very solid command of the language. Now the work is refining the details and getting closer to native speech.','Impressionante! 🏆 Você tem um domínio muito sólido do idioma. Agora o trabalho é refinar os detalhes e se aproximar da fala nativa.','¡Impresionante! 🏆 Tienes un dominio muy sólido del idioma. Ahora el trabajo es pulir los detalles y acercarte al habla nativa.'],
['Choose the Stage to load','Escolha a etapa para carregar','Elige la etapa que quieres cargar'],
['Only this Stage is downloaded, to save data.','Só esta etapa é baixada, para economizar dados.','Solo se descarga esta etapa, para ahorrar datos.'],
['Complete Lesson {0} Check to unlock Lesson {1} Check.','Complete o Lesson Check da Lição {0} para liberar o da Lição {1}.','Completa el Lesson Check de la Lección {0} para desbloquear el de la Lección {1}.'],
/* home 2.0 (1.11.18) */
["Overview","Visão geral","Resumen"],
["Journey","Jornada","Trayectoria"],
["Mistakes","Erros","Errores"],
["Share","Compartilhar","Compartir"],
["Student since {0}","Estudante desde {0}","Alumno desde {0}"],
["· {0} days of study","· {0} dias de estudo","· {0} días de estudio"],
["Weekly goal","Meta semanal","Meta semanal"],
["Your path", "Seu caminho", "Tu camino"],
["Stages conquered", "Stages conquistadas", "Etapas conquistadas"],
["Your words", "Suas palavras", "Tus palabras"],
["Continue the journey", "Continuar a jornada", "Continuar el viaje"],
["Chapter {0}", "Capítulo {0}", "Capítulo {0}"],
["Gold: exam 90% or more", "Ouro: prova com 90% ou mais", "Oro: examen con 90% o más"],
["Silver: exam below 90%", "Prata: prova abaixo de 90%", "Plata: examen por debajo de 90%"],
["Gold ribbon", "Fita dourada", "Cinta dorada"],
["Silver ribbon", "Fita prateada", "Cinta plateada"],
["Stage conquered", "Stage conquistada", "Etapa conquistada"],
["Exam {0}%", "Prova {0}%", "Examen {0}%"],
["{0} words · Exam {1}%", "{0} palavras · Prova {1}%", "{0} palabras · Examen {1}%"],
["{0} words", "{0} palavras", "{0} palabras"],
["{0} words · Stage conquered", "{0} palavras · Stage conquistada", "{0} palabras · Etapa conquistada"],
["{0} / {1} · {2} words", "{0} / {1} · {2} palavras", "{0} / {1} · {2} palabras"],
["{0} more words to reach {1}", "Faltam {0} palavras para chegar a {1}", "Faltan {0} palabras para llegar a {1}"],
["The First Steps", "Os primeiros passos", "Los primeros pasos"],
["Finding Your Voice", "Encontrando sua voz", "Encontrando tu voz"],
["The Open Road", "A estrada aberta", "El camino abierto"],
["Crossing the Bridge", "Atravessando a ponte", "Cruzando el puente"],
["The Wide Plains", "As grandes planícies", "Las grandes llanuras"],
["The Long Climb", "A longa subida", "La larga subida"],
["Through the Storm", "Atravessando a tempestade", "A través de la tormenta"],
["The High Ridge", "A crista da montanha", "La cresta de la montaña"],
["Above the Clouds", "Acima das nuvens", "Por encima de las nubes"],
["The Silver Gate", "O portão de prata", "La puerta de plata"],
["The Last Mile", "A última milha", "La última milla"],
["The Summit", "O cume", "La cumbre"],
["You already speak {0} words of English.", "Você já fala {0} palavras de inglês.", "Ya hablas {0} palabras de inglés."],
["{0} words of English, and every one of them is yours to keep.", "{0} palavras de inglês, e cada uma delas é sua para sempre.", "{0} palabras de inglés, y cada una es tuya para siempre."],
["Say it out loud: {0} words in English, and counting.", "Diga em voz alta: {0} palavras em inglês, e contando.", "Dilo en voz alta: {0} palabras en inglés, y sumando."],
["When you started, none of these {0} words were in your head.", "Quando você começou, nenhuma dessas {0} palavras estava na sua cabeça.", "Cuando empezaste, ninguna de estas {0} palabras estaba en tu cabeza."],
["{0} words. Each lesson put a few more in your pocket.", "{0} palavras. Cada aula colocou mais algumas no seu bolso.", "{0} palabras. Cada clase puso unas cuantas más en tu bolsillo."],
["Basic English runs on about 850 words. You are at {0} and moving fast.", "O Basic English funciona com cerca de 850 palavras. Você já está em {0} e avançando rápido.", "El Basic English funciona con unas 850 palabras. Ya estás en {0} y avanzas rápido."],
["{0} words already: enough to start real conversations.", "Já são {0} palavras: o suficiente para começar conversas de verdade.", "Ya son {0} palabras: suficiente para empezar conversaciones reales."],
["About 3,500 words make up around 90% of everyday English. You already have {0}.", "Cerca de 3.500 palavras formam uns 90% do inglês do dia a dia. Você já tem {0}.", "Unas 3.500 palabras forman alrededor del 90% del inglés cotidiano. Ya tienes {0}."],
["With {0} words you can say far more than most people think.", "Com {0} palavras você diz muito mais do que a maioria imagina.", "Con {0} palabras puedes decir mucho más de lo que la mayoría imagina."],
["Shakespeare used about 31,000 different word forms across all his works. You are at {0} and climbing.", "Shakespeare usou cerca de 31 mil formas de palavras diferentes em todas as suas obras. Você está em {0} e subindo.", "Shakespeare usó unas 31.000 formas de palabras distintas en toda su obra. Tú estás en {0} y subiendo."],
["{0} words: a real vocabulary, built one lesson at a time.", "{0} palavras: um vocabulário de verdade, construído aula por aula.", "{0} palabras: un vocabulario de verdad, construido clase a clase."],
["{0} words: you have passed the roughly 3,500 that make up 90% of everyday English.", "{0} palavras: você passou das cerca de 3.500 que formam 90% do inglês do dia a dia.", "{0} palabras: has superado las 3.500 aproximadas que forman el 90% del inglés cotidiano."],
["Shakespeare used about 31,000 different word forms in all his works. You already have {0}.", "Shakespeare usou cerca de 31 mil formas de palavras diferentes em todas as suas obras. Você já tem {0}.", "Shakespeare usó unas 31.000 formas de palabras distintas en toda su obra. Tú ya tienes {0}."],
["You speak {0} words of English. An adult native speaker knows between 20,000 and 35,000: keep going.", "Você fala {0} palavras de inglês. Um adulto nativo conhece entre 20 mil e 35 mil: continue!", "Hablas {0} palabras de inglés. Un adulto nativo conoce entre 20.000 y 35.000: sigue así."],
["{0} words. This is what dedication looks like.", "{0} palavras. É assim que a dedicação se parece.", "{0} palabras. Así se ve la dedicación."],
["less","menos","menos"],
["more exercises (bigger and darker)","mais exercícios (maior e mais escura)","más ejercicios (más grande y oscura)"],
["{0} days","{0} dias","{0} días"],
["Study {0} days a week.","Estude {0} dias por semana.","Estudia {0} días por semana."],
["Goal reached this week!","Meta da semana alcançada!","¡Meta de la semana alcanzada!"],
["Last 30 days","Últimos 30 dias","Últimos 30 días"],
["{0} days studied","{0} dias estudados","{0} días estudiados"],
["How to earn medals","Como ganhar medalhas","Cómo ganar medallas"],
["Finish your first Lesson Check","Conclua seu primeiro Lesson Check","Termina tu primer Lesson Check"],
["Finish 10 Lesson Checks","Conclua 10 Lesson Checks","Termina 10 Lesson Checks"],
["Get 100% in a Lesson Check","Tire 100% em um Lesson Check","Saca 100% en un Lesson Check"],
["Study 7 days in a row","Estude 7 dias seguidos","Estudia 7 días seguidos"],
["Finish every Lesson Check of a Stage","Conclua todos os Lesson Checks de um Stage","Termina todos los Lesson Checks de una Etapa"],
["Do your first Workbook section","Faça sua primeira seção do Workbook","Haz tu primera sección del Workbook"],
["Do 50 exercises","Faça 50 exercícios","Haz 50 ejercicios"],
["Keep a 90% average after 5 Lesson Checks","Mantenha 90% de média após 5 Lesson Checks","Mantén un 90% de promedio tras 5 Lesson Checks"],
["My Journey","Minha jornada","Mi trayectoria"],
["Your Stages, one by one.","Seus Stages, um por um.","Tus etapas, una por una."],
["Certificate not available yet","Certificado ainda não disponível","Certificado aún no disponible"],
["Available after your teacher approves it","Disponível depois que seu professor aprovar","Disponible cuando tu profesor lo apruebe"],
["Weekly tips history","Histórico das dicas da semana","Historial de consejos semanales"],
["Helpful","Útil","Útil"],
["Where you miss most","Onde você mais erra","Dónde más fallas"],
["No mistakes saved yet. Keep practising!","Nenhum erro salvo ainda. Continue praticando!","Aún no hay errores guardados. ¡Sigue practicando!"],
["Redo","Refazer","Repetir"],
["Redo only these ({0})","Refazer só estes ({0})","Repetir solo estos ({0})"],
["Done!","Pronto!","¡Listo!"],
["Your answer","Sua resposta","Tu respuesta"],
["Correct answer: {0}","Resposta correta: {0}","Respuesta correcta: {0}"],
["Recent mistakes","Erros recentes","Errores recientes"],
["Privacy and effects","Privacidade e efeitos","Privacidad y efectos"],
["Show me in the class ranking","Mostrar-me no ranking da turma","Mostrarme en el ranking de la clase"],
["Other students can see your first name and streak.","Outros alunos veem seu primeiro nome e sua sequência.","Otros alumnos ven tu nombre y tu racha."],
["Animations and sounds","Animações e sons","Animaciones y sonidos"],
["· 1 day of study","· 1 dia de estudo","· 1 día de estudio"],
["1 day studied","1 dia estudado","1 día estudiado"],
["day of study","dia de estudo","día de estudio"],
["day in a row","dia seguido","día seguido"],
["days of study","dias de estudo","días de estudio"],
["Lesson Checks","Lesson Checks","Lesson Checks"],
["days in a row","dias seguidos","días seguidos"],
["Keep going!","Continue assim!","¡Sigue así!"],
["Close","Fechar","Cerrar"],
["Next","Próximo","Siguiente"],
["Back to the stage","Voltar ao stage","Volver a la etapa"],
["{0} done","{0} feitos","{0} hechos"],
["{0} to go","{0} faltam","{0} por hacer"],
["{0} released","{0} liberadas","{0} liberadas"],
["Your weekly tips","Suas dicas da semana","Tus consejos de la semana"],
["Your weekly tips, {0}","Suas dicas da semana, {0}","Tus consejos de la semana, {0}"],
["See tips →","Ver as dicas →","Ver los consejos →"],
["NEW · SATURDAY","NOVO · SÁBADO","NUEVO · SÁBADO"],
["Catch up, then go on","Recupere o atraso e siga em frente","Ponte al día y sigue adelante"],
["Weekly tips","Dicas da semana","Consejos de la semana"],["YOUR TASK FOR TODAY","SUA TAREFA DE HOJE","TU TAREA DE HOY"],
["{0} OF {1} DONE","{0} DE {1} FEITAS","{0} DE {1} HECHAS"],
["Tap to start","Toque para começar","Toca para empezar"],
["Missed class","Aula perdida","Clase perdida"],
["All done for today!","Tudo feito por hoje!","¡Todo hecho por hoy!"],
["You did every activity of Lesson {0}.","Você fez todas as atividades da Lição {0}.","Hiciste todas las actividades de la Lección {0}."],
["CATCH UP","RECUPERAR","RECUPERAR"],
["Pictures, words, reading and dictation","Figuras, palavras, leitura e ditado","Imágenes, palabras, lectura y dictado"],
["Lesson {0} of {1}","Lição {0} de {1}","Lección {0} de {1}"],
["{0} of {1} exercises done","{0} de {1} exercícios feitos","{0} de {1} ejercicios hechos"],
["{0} of {1} sections done","{0} de {1} seções feitas","{0} de {1} secciones hechas"],
["{0} of {1} checks done","{0} de {1} checks feitos","{0} de {1} checks hechos"],
["Open profile →","Abrir perfil →","Abrir perfil →"],
["Start exam →","Iniciar prova →","Empezar examen →"],
["NEW","NOVO","NUEVO"],
["STAGE EXAM","PROVA DO STAGE","EXAMEN DE LA ETAPA"],
["Stage test","Teste do Stage","Prueba de la Etapa"],
["Certificate","Certificado","Certificado"],
["Download certificate","Baixar certificado","Descargar certificado"],
["Lesson Check","Lesson Check","Lesson Check"],
["not done","não feito","sin hacer"],
["Take test","Fazer o teste","Hacer la prueba"],
["Skipped: you started at Stage {0}. You can still practise this book.","Pulado: você começou no Stage {0}. Você ainda pode praticar este livro.","Omitido: empezaste en la Etapa {0}. Aún puedes practicar este libro."],
["Back to Stage {0}","Voltar ao Stage {0}","Volver a la Etapa {0}"],
["{0} of {1}","{0} de {1}","{0} de {1}"],
["skipped","pulado","omitido"],
];
var X=[ /* forced Portuguese in the English course: [English, Português, Español] */
["No answer.","Sem resposta.","No answer."],
["Choose an option.","Escolha uma opção.","Choose an option."],
["Check the model answer.","Confira a resposta certa.","Check the model answer."],
["Choose Right or Wrong.","Escolha Certo ou Errado.","Choose Right or Wrong."],
["This answer is right.","Esta resposta está certa.","This answer is right."],
["This answer is wrong.","Esta resposta está errada.","This answer is wrong."],
["Choose an answer.","Escolha uma resposta.","Choose an answer."],
["Choose Yes or No.","Escolha Sim ou Não.","Choose Yes or No."],
["This sentence is right.","Esta frase está certa.","This sentence is right."],
["This sentence is wrong.","Esta frase está errada.","This sentence is wrong."],
["Write the correct word.","Escreva a palavra correta.","Write the correct word."],
["In the Callan Method, the answer must be a full sentence.","No Método Callan, a resposta deve ser uma frase completa.","In the Callan Method, the answer must be a full sentence."],
["Check the punctuation: it is part of the model answer (comma, semicolon, full stop or question mark).","Confira a pontuação: ela faz parte da resposta certa (vírgula, ponto e vírgula, ponto final ou interrogação).","Check the punctuation: it is part of the model answer (comma, semicolon, full stop or question mark)."],
["✔ Correct","✔ Correto","✔ Correct"],
["✖ Wrong","✖ Errado","✖ Wrong"],
["Model answer:","Resposta certa:","Model answer:"],
["Wrong answer shown:","Resposta errada mostrada:","Wrong answer shown:"],
["Situation:","Situação:","Situation:"],
["Your answer","Sua resposta","Your answer"],
["Available words","Palavras disponíveis","Available words"],
["Tap the words below.","Toque nas palavras abaixo.","Tap the words below."],
["If it is wrong, write the correct word:","Se estiver errada, escreva a palavra correta:","If it is wrong, write the correct word:"],
["Check","Verificar","Check"],
["Clear","Limpar","Clear"],
["Redo","Refazer","Redo"],
["Start over","Recomeçar","Start over"],
["Missing word","Palavra que falta","Missing word"],
["Choose…","Escolha…","Choose…"],
["Answer the five questions and press Check.","Responda às cinco perguntas e toque em Verificar.","Answer the five questions and press Check."],
["The score does not unlock the next check yet. Press Redo and try again.","A nota ainda não libera o próximo check. Toque em Refazer e tente de novo.","The score does not unlock the next check yet. Press Redo and try again."],
["Keep going! {0} still has to be checked.","Continue! {0} ainda precisa ser verificada.","Keep going! {0} still has to be checked."],
["{0} completed! {1} is now unlocked.","{0} concluída! {1} foi liberada.","{0} completed! {1} is now unlocked."],
["Excellent! You have completed all the Lesson Checks available.","Excelente! Você concluiu todos os Lesson Checks disponíveis.","Excellent! You have completed all the Lesson Checks available."],
["Do the exercises and press Check. Remember: always a full sentence.","Faça os exercícios e toque em Verificar. Lembre-se: sempre uma frase completa.","Do the exercises and press Check. Remember: always a full sentence."],
["Well done, keep going! {0} exercises left to complete {1}.","Muito bem, continue! Faltam {0} exercícios para concluir {1}.","Well done, keep going! {0} exercises left to complete {1}."],
["Well done, keep going! {0} exercise left to complete {1}.","Muito bem, continue! Falta {0} exercício para concluir {1}.","Well done, keep going! {0} exercise left to complete {1}."],
["{0} completed! Well done.","{0} concluída! Muito bem.","{0} completed! Well done."],
["Do the four sections and press Check in each one.","Faça as quatro seções e toque em Check em cada uma.","Do the four sections and press Check in each one."],
["Keep going: {0} sections left.","Continue: faltam {0} seções.","Keep going: {0} sections left."],
["Keep going: {0} section left.","Continue: falta {0} seção.","Keep going: {0} section left."],
["Exercise {0} of {1}","Exercício {0} de {1}","Ejercicio {0} de {1}"],
["Select and copy the text above.","Selecione e copie o texto acima.","Select and copy the text above."],
["Report copied. Paste it into your chat with the teacher.","Relatório copiado. Cole na sua conversa com o professor.","Report copied. Paste it into your chat with the teacher."],
["Copy report","Copiar relatório","Copy report"],
["Send via WhatsApp","Enviar pelo WhatsApp","Send via WhatsApp"],
["Report to send to the teacher","Relatório para enviar ao professor","Report to send to the teacher"],
["Your scores are saved on the server and your teacher can see them.","Suas notas ficam salvas no servidor e seu professor pode vê-las.","Your scores are saved on the server and your teacher can see them."],
["Complete the sentence.","Complete a frase.","Complete the sentence."],
["Answer the question","Responda à pergunta","Answer the question"],
["Build the answer","Monte a resposta","Build the answer"],
["Read the text. Tick True or False.","Leia o texto. Marque Verdadeiro ou Falso.","Read the text. Tick True or False."],
["Type the answer as a full sentence, repeating the words of the question.","Digite a resposta em uma frase completa, repetindo as palavras da pergunta.","Type the answer as a full sentence, repeating the words of the question."],
["Tap the words in the right order to build the full answer. Tap a word you have placed to take it back.","Monte a resposta completa na ordem certa.","Ordena las palabras para formar la respuesta completa."],
["Complete the sentences with words from the box.","Complete as frases com palavras do quadro.","Complete the sentences with words from the box."],
["Put the words in the correct order.","Coloque as palavras na ordem correta.","Put the words in the correct order."],
["Choose the correct word.","Escolha a palavra correta.","Choose the correct word."],
["Choose the correct word (A, B or C).","Escolha a palavra correta (A, B ou C).","Choose the correct word (A, B or C)."],
["Find the mistake. Circle it and write the correct word.","Encontre o erro. Circule-o e escreva a palavra correta.","Find the mistake. Circle it and write the correct word."],
["Correct the mistake","Corrija o erro","Correct the mistake"],
["Tap the wrong word.","Toque na palavra errada.","Tap the wrong word."],
["Write only the correct word:","Escreva só a palavra correta:","Write only the correct word:"],
["Write the whole sentence:","Escreva a frase inteira:","Write the whole sentence:"],
["Type the whole sentence instead","Prefiro escrever a frase inteira","Type the whole sentence instead"],
["Tap the wrong word and write the correct one.","Toque na palavra errada e escreva a correta.","Tap the wrong word and write the correct one."],
["Correct the sentence.","Corrija a frase.","Correct the sentence."],
["Tap the wrong word.","Toque na palavra errada.","Tap the wrong word."],
["Complete the sentence","Complete a frase","Complete the sentence"],
["Type the missing word. Grammar: {0}","Complete a lacuna. Gramática: {0}","Type the missing word. Grammar: {0}"],
["Choose the correct word","Escolha a palavra correta","Elige la palabra correcta"],
["Build the sentence","Monte a frase","Construye la frase"],
["Build the sentence.","Monte a frase.","Construye la frase."],
["Complete the sequence.","Complete a sequência.","Completa la secuencia."],
["Choose the correct option. Grammar: {0}","Escolha a opção correta. Gramática: {0}","Elige la opción correcta. Gramática: {0}"],
["Choose the correct word to complete each sentence. Grammar: {0}","Escolha a palavra correta. Gramática: {0}","Elige la palabra correcta. Gramática: {0}"],
["Tap the words in the right order to build the sentence. Tap a word you have placed to take it back. Grammar: {0}","Monte a frase na ordem certa. Gramática: {0}","Ordena las palabras para formar la frase. Gramática: {0}"],
["Choose the correct answer for each question.","Escolha a resposta correta para cada pergunta.","Elige la respuesta correcta para cada pregunta."],
["A, B or C","A, B ou C","A, B o C"],
["One word","Uma palavra","Una palabra"],
["Right or wrong?","Certo ou errado?","¿Correcto o incorrecto?"],
["Yes or No","Sim ou Não","Sí o No"],
["Book exercise {0}","Exercício {0} do livro","Ejercicio {0} del libro"],
["Words","Palavras","Palabras"],
["Picture {0}","Figura {0}","Imagen {0}"],
["— choose —","— escolha —","— elige —"],
["Each sentence has a mistake. Type the correct sentence. Grammar: {0}","Corrija o erro de cada frase. Gramática: {0}","Corrige el error de cada frase. Gramática: {0}"],
["Dictation. Listen and write.","Ditado. Ouça e escreva.","Dictation. Listen and write."],
["Match the pictures with the words. Draw a line.","Ligue as figuras às palavras. Trace uma linha.","Match the pictures with the words. Draw a line."],
["Match the beginnings (1–6) with the endings (A–F). Write the letter.","Una os começos (1–6) aos finais (A–F). Escreva a letra.","Match the beginnings (1–6) with the endings (A–F). Write the letter."],
["Write ONE word in each gap.","Escreva UMA palavra em cada lacuna.","Write ONE word in each gap."],
["Word formation.","Formação de palavras.","Word formation."],
["Matching headings.","Associe os títulos.","Matching headings."],
["Key word transformation.","Transformação com a palavra-chave.","Key word transformation."],
["Look at the picture. Choose the correct words.","Olhe a figura. Escolha as palavras corretas.","Look at the picture. Choose the correct words."],
["Look at the picture. Choose the correct word.","Olhe a figura. Escolha a palavra correta.","Look at the picture. Choose the correct word."],
["Look at the picture in B. Tick True or False.","Olhe a figura em B. Marque Verdadeiro ou Falso.","Look at the picture in B. Tick True or False."],
["Make questions to the answers.","Faça perguntas para as respostas.","Make questions to the answers."],
["Writing","Escrita","Writing"],
["Write.","Escreva.","Write."],
["Match the words in column A with column B. Write the letter.","Una as palavras da coluna A às da coluna B. Escreva a letra.","Match the words in column A with column B. Write the letter."],
["Match the opposites. Write the letter.","Una os opostos. Escreva a letra.","Match the opposites. Write the letter."],
["Match the words. Write the letter.","Una as palavras. Escreva a letra.","Match the words. Write the letter."],
["Write “the same as” or “different from”.","Escreva “the same as” ou “different from”.","Write “the same as” or “different from”."],
["Write “Why” or “Because”.","Escreva “Why” ou “Because”.","Write “Why” or “Because”."],
["Write “a.m.” or “p.m.”.","Escreva “a.m.” ou “p.m.”.","Write “a.m.” or “p.m.”."],
["Answer as each question asks: choose A, B or C.","Responda como cada pergunta pede: escolha A, B ou C.","Responde como pide cada pregunta."],
["Answer as each question asks: choose one word.","Responda como cada pergunta pede: escolha uma palavra.","Responde como pide cada pregunta."],
["Answer as each question asks: choose Yes or No.","Responda como cada pergunta pede: escolha Yes ou No.","Responde como pide cada pregunta."],
["Answer as each question asks: say if the sentence is right or wrong (if wrong, write the correct word).","Responda como cada pergunta pede: diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta.","Responde como pide cada pregunta."],
["Answer as each question asks: choose A, B or C; or choose one word.","Responda como cada pergunta pede: escolha A, B ou C; ou escolha uma palavra.","Responde como pide cada pregunta."],
["Answer as each question asks: choose A, B or C; or choose Yes or No.","Responda como cada pergunta pede: escolha A, B ou C; ou escolha Yes ou No.","Responde como pide cada pregunta."],
["Answer as each question asks: choose A, B or C; or say if the sentence is right or wrong (if wrong, write the correct word).","Responda como cada pergunta pede: escolha A, B ou C; ou diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta.","Responde como pide cada pregunta."],
["Answer as each question asks: choose one word; or choose A, B or C.","Responda como cada pergunta pede: escolha uma palavra; ou escolha A, B ou C.","Responde como pide cada pregunta."],
["Answer as each question asks: choose one word; or choose Yes or No.","Responda como cada pergunta pede: escolha uma palavra; ou escolha Yes ou No.","Responde como pide cada pregunta."],
["Answer as each question asks: choose one word; or say if the sentence is right or wrong (if wrong, write the correct word).","Responda como cada pergunta pede: escolha uma palavra; ou diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta.","Responde como pide cada pregunta."],
["Answer as each question asks: choose Yes or No; or choose A, B or C.","Responda como cada pergunta pede: escolha Yes ou No; ou escolha A, B ou C.","Responde como pide cada pregunta."],
["Answer as each question asks: choose Yes or No; or choose one word.","Responda como cada pergunta pede: escolha Yes ou No; ou escolha uma palavra.","Responde como pide cada pregunta."],
["Answer as each question asks: choose Yes or No; or say if the sentence is right or wrong (if wrong, write the correct word).","Responda como cada pergunta pede: escolha Yes ou No; ou diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta.","Responde como pide cada pregunta."],
["Answer as each question asks: say if the sentence is right or wrong (if wrong, write the correct word); or choose A, B or C.","Responda como cada pergunta pede: diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; ou escolha A, B ou C.","Responde como pide cada pregunta."],
["Answer as each question asks: say if the sentence is right or wrong (if wrong, write the correct word); or choose one word.","Responda como cada pergunta pede: diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; ou escolha uma palavra.","Responde como pide cada pregunta."],
["Answer as each question asks: say if the sentence is right or wrong (if wrong, write the correct word); or choose Yes or No.","Responda como cada pergunta pede: diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; ou escolha Yes ou No.","Responde como pide cada pregunta."],
["Answer as each question asks: choose A, B or C; choose one word; or choose Yes or No.","Responda como cada pergunta pede: escolha A, B ou C; escolha uma palavra; ou escolha Yes ou No.","Responde como pide cada pregunta."],
["Answer as each question asks: choose A, B or C; choose one word; or say if the sentence is right or wrong (if wrong, write the correct word).","Responda como cada pergunta pede: escolha A, B ou C; escolha uma palavra; ou diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta.","Responde como pide cada pregunta."],
["Answer as each question asks: choose A, B or C; choose Yes or No; or choose one word.","Responda como cada pergunta pede: escolha A, B ou C; escolha Yes ou No; ou escolha uma palavra.","Responde como pide cada pregunta."],
["Answer as each question asks: choose A, B or C; choose Yes or No; or say if the sentence is right or wrong (if wrong, write the correct word).","Responda como cada pergunta pede: escolha A, B ou C; escolha Yes ou No; ou diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta.","Responde como pide cada pregunta."],
["Answer as each question asks: choose A, B or C; say if the sentence is right or wrong (if wrong, write the correct word); or choose one word.","Responda como cada pergunta pede: escolha A, B ou C; diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; ou escolha uma palavra.","Responde como pide cada pregunta."],
["Answer as each question asks: choose A, B or C; say if the sentence is right or wrong (if wrong, write the correct word); or choose Yes or No.","Responda como cada pergunta pede: escolha A, B ou C; diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; ou escolha Yes ou No.","Responde como pide cada pregunta."],
["Answer as each question asks: choose one word; choose A, B or C; or choose Yes or No.","Responda como cada pergunta pede: escolha uma palavra; escolha A, B ou C; ou escolha Yes ou No.","Responde como pide cada pregunta."],
["Answer as each question asks: choose one word; choose A, B or C; or say if the sentence is right or wrong (if wrong, write the correct word).","Responda como cada pergunta pede: escolha uma palavra; escolha A, B ou C; ou diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta.","Responde como pide cada pregunta."],
["Answer as each question asks: choose one word; choose Yes or No; or choose A, B or C.","Responda como cada pergunta pede: escolha uma palavra; escolha Yes ou No; ou escolha A, B ou C.","Responde como pide cada pregunta."],
["Answer as each question asks: choose one word; choose Yes or No; or say if the sentence is right or wrong (if wrong, write the correct word).","Responda como cada pergunta pede: escolha uma palavra; escolha Yes ou No; ou diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta.","Responde como pide cada pregunta."],
["Answer as each question asks: choose one word; say if the sentence is right or wrong (if wrong, write the correct word); or choose A, B or C.","Responda como cada pergunta pede: escolha uma palavra; diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; ou escolha A, B ou C.","Responde como pide cada pregunta."],
["Answer as each question asks: choose one word; say if the sentence is right or wrong (if wrong, write the correct word); or choose Yes or No.","Responda como cada pergunta pede: escolha uma palavra; diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; ou escolha Yes ou No.","Responde como pide cada pregunta."],
["Answer as each question asks: choose Yes or No; choose A, B or C; or choose one word.","Responda como cada pergunta pede: escolha Yes ou No; escolha A, B ou C; ou escolha uma palavra.","Responde como pide cada pregunta."],
["Answer as each question asks: choose Yes or No; choose A, B or C; or say if the sentence is right or wrong (if wrong, write the correct word).","Responda como cada pergunta pede: escolha Yes ou No; escolha A, B ou C; ou diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta.","Responde como pide cada pregunta."],
["Answer as each question asks: choose Yes or No; choose one word; or choose A, B or C.","Responda como cada pergunta pede: escolha Yes ou No; escolha uma palavra; ou escolha A, B ou C.","Responde como pide cada pregunta."],
["Answer as each question asks: choose Yes or No; choose one word; or say if the sentence is right or wrong (if wrong, write the correct word).","Responda como cada pergunta pede: escolha Yes ou No; escolha uma palavra; ou diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta.","Responde como pide cada pregunta."],
["Answer as each question asks: choose Yes or No; say if the sentence is right or wrong (if wrong, write the correct word); or choose A, B or C.","Responda como cada pergunta pede: escolha Yes ou No; diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; ou escolha A, B ou C.","Responde como pide cada pregunta."],
["Answer as each question asks: choose Yes or No; say if the sentence is right or wrong (if wrong, write the correct word); or choose one word.","Responda como cada pergunta pede: escolha Yes ou No; diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; ou escolha uma palavra.","Responde como pide cada pregunta."],
["Answer as each question asks: say if the sentence is right or wrong (if wrong, write the correct word); choose A, B or C; or choose one word.","Responda como cada pergunta pede: diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; escolha A, B ou C; ou escolha uma palavra.","Responde como pide cada pregunta."],
["Answer as each question asks: say if the sentence is right or wrong (if wrong, write the correct word); choose A, B or C; or choose Yes or No.","Responda como cada pergunta pede: diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; escolha A, B ou C; ou escolha Yes ou No.","Responde como pide cada pregunta."],
["Answer as each question asks: say if the sentence is right or wrong (if wrong, write the correct word); choose one word; or choose A, B or C.","Responda como cada pergunta pede: diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; escolha uma palavra; ou escolha A, B ou C.","Responde como pide cada pregunta."],
["Answer as each question asks: say if the sentence is right or wrong (if wrong, write the correct word); choose one word; or choose Yes or No.","Responda como cada pergunta pede: diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; escolha uma palavra; ou escolha Yes ou No.","Responde como pide cada pregunta."],
["Answer as each question asks: say if the sentence is right or wrong (if wrong, write the correct word); choose Yes or No; or choose A, B or C.","Responda como cada pergunta pede: diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; escolha Yes ou No; ou escolha A, B ou C.","Responde como pide cada pregunta."],
["Answer as each question asks: say if the sentence is right or wrong (if wrong, write the correct word); choose Yes or No; or choose one word.","Responda como cada pergunta pede: diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; escolha Yes ou No; ou escolha uma palavra.","Responde como pide cada pregunta."],
["Answer as each question asks: choose A, B or C; choose one word; choose Yes or No; or say if the sentence is right or wrong (if wrong, write the correct word).","Responda como cada pergunta pede: escolha A, B ou C; escolha uma palavra; escolha Yes ou No; ou diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta.","Responde como pide cada pregunta."],
["Answer as each question asks: choose A, B or C; choose one word; say if the sentence is right or wrong (if wrong, write the correct word); or choose Yes or No.","Responda como cada pergunta pede: escolha A, B ou C; escolha uma palavra; diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; ou escolha Yes ou No.","Responde como pide cada pregunta."],
["Answer as each question asks: choose A, B or C; choose Yes or No; choose one word; or say if the sentence is right or wrong (if wrong, write the correct word).","Responda como cada pergunta pede: escolha A, B ou C; escolha Yes ou No; escolha uma palavra; ou diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta.","Responde como pide cada pregunta."],
["Answer as each question asks: choose A, B or C; choose Yes or No; say if the sentence is right or wrong (if wrong, write the correct word); or choose one word.","Responda como cada pergunta pede: escolha A, B ou C; escolha Yes ou No; diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; ou escolha uma palavra.","Responde como pide cada pregunta."],
["Answer as each question asks: choose A, B or C; say if the sentence is right or wrong (if wrong, write the correct word); choose one word; or choose Yes or No.","Responda como cada pergunta pede: escolha A, B ou C; diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; escolha uma palavra; ou escolha Yes ou No.","Responde como pide cada pregunta."],
["Answer as each question asks: choose A, B or C; say if the sentence is right or wrong (if wrong, write the correct word); choose Yes or No; or choose one word.","Responda como cada pergunta pede: escolha A, B ou C; diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; escolha Yes ou No; ou escolha uma palavra.","Responde como pide cada pregunta."],
["Answer as each question asks: choose one word; choose A, B or C; choose Yes or No; or say if the sentence is right or wrong (if wrong, write the correct word).","Responda como cada pergunta pede: escolha uma palavra; escolha A, B ou C; escolha Yes ou No; ou diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta.","Responde como pide cada pregunta."],
["Answer as each question asks: choose one word; choose A, B or C; say if the sentence is right or wrong (if wrong, write the correct word); or choose Yes or No.","Responda como cada pergunta pede: escolha uma palavra; escolha A, B ou C; diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; ou escolha Yes ou No.","Responde como pide cada pregunta."],
["Answer as each question asks: choose one word; choose Yes or No; choose A, B or C; or say if the sentence is right or wrong (if wrong, write the correct word).","Responda como cada pergunta pede: escolha uma palavra; escolha Yes ou No; escolha A, B ou C; ou diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta.","Responde como pide cada pregunta."],
["Answer as each question asks: choose one word; choose Yes or No; say if the sentence is right or wrong (if wrong, write the correct word); or choose A, B or C.","Responda como cada pergunta pede: escolha uma palavra; escolha Yes ou No; diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; ou escolha A, B ou C.","Responde como pide cada pregunta."],
["Answer as each question asks: choose one word; say if the sentence is right or wrong (if wrong, write the correct word); choose A, B or C; or choose Yes or No.","Responda como cada pergunta pede: escolha uma palavra; diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; escolha A, B ou C; ou escolha Yes ou No.","Responde como pide cada pregunta."],
["Answer as each question asks: choose one word; say if the sentence is right or wrong (if wrong, write the correct word); choose Yes or No; or choose A, B or C.","Responda como cada pergunta pede: escolha uma palavra; diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; escolha Yes ou No; ou escolha A, B ou C.","Responde como pide cada pregunta."],
["Answer as each question asks: choose Yes or No; choose A, B or C; choose one word; or say if the sentence is right or wrong (if wrong, write the correct word).","Responda como cada pergunta pede: escolha Yes ou No; escolha A, B ou C; escolha uma palavra; ou diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta.","Responde como pide cada pregunta."],
["Answer as each question asks: choose Yes or No; choose A, B or C; say if the sentence is right or wrong (if wrong, write the correct word); or choose one word.","Responda como cada pergunta pede: escolha Yes ou No; escolha A, B ou C; diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; ou escolha uma palavra.","Responde como pide cada pregunta."],
["Answer as each question asks: choose Yes or No; choose one word; choose A, B or C; or say if the sentence is right or wrong (if wrong, write the correct word).","Responda como cada pergunta pede: escolha Yes ou No; escolha uma palavra; escolha A, B ou C; ou diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta.","Responde como pide cada pregunta."],
["Answer as each question asks: choose Yes or No; choose one word; say if the sentence is right or wrong (if wrong, write the correct word); or choose A, B or C.","Responda como cada pergunta pede: escolha Yes ou No; escolha uma palavra; diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; ou escolha A, B ou C.","Responde como pide cada pregunta."],
["Answer as each question asks: choose Yes or No; say if the sentence is right or wrong (if wrong, write the correct word); choose A, B or C; or choose one word.","Responda como cada pergunta pede: escolha Yes ou No; diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; escolha A, B ou C; ou escolha uma palavra.","Responde como pide cada pregunta."],
["Answer as each question asks: choose Yes or No; say if the sentence is right or wrong (if wrong, write the correct word); choose one word; or choose A, B or C.","Responda como cada pergunta pede: escolha Yes ou No; diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; escolha uma palavra; ou escolha A, B ou C.","Responde como pide cada pregunta."],
["Answer as each question asks: say if the sentence is right or wrong (if wrong, write the correct word); choose A, B or C; choose one word; or choose Yes or No.","Responda como cada pergunta pede: diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; escolha A, B ou C; escolha uma palavra; ou escolha Yes ou No.","Responde como pide cada pregunta."],
["Answer as each question asks: say if the sentence is right or wrong (if wrong, write the correct word); choose A, B or C; choose Yes or No; or choose one word.","Responda como cada pergunta pede: diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; escolha A, B ou C; escolha Yes ou No; ou escolha uma palavra.","Responde como pide cada pregunta."],
["Answer as each question asks: say if the sentence is right or wrong (if wrong, write the correct word); choose one word; choose A, B or C; or choose Yes or No.","Responda como cada pergunta pede: diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; escolha uma palavra; escolha A, B ou C; ou escolha Yes ou No.","Responde como pide cada pregunta."],
["Answer as each question asks: say if the sentence is right or wrong (if wrong, write the correct word); choose one word; choose Yes or No; or choose A, B or C.","Responda como cada pergunta pede: diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; escolha uma palavra; escolha Yes ou No; ou escolha A, B ou C.","Responde como pide cada pregunta."],
["Answer as each question asks: say if the sentence is right or wrong (if wrong, write the correct word); choose Yes or No; choose A, B or C; or choose one word.","Responda como cada pergunta pede: diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; escolha Yes ou No; escolha A, B ou C; ou escolha uma palavra.","Responde como pide cada pregunta."],
["Answer as each question asks: say if the sentence is right or wrong (if wrong, write the correct word); choose Yes or No; choose one word; or choose A, B or C.","Responda como cada pergunta pede: diga se a frase está certa (Right) ou errada (Wrong); se errada, escreva a palavra correta; escolha Yes ou No; escolha uma palavra; ou escolha A, B ou C.","Responde como pide cada pregunta."]
];
function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
var MAP={},TPL=[];
function add(entry){
  var i;
  for(i=0;i<entry.length;i++){
    var s=entry[i];
    if(s.indexOf('{0}')>=0){
      var gen=!/[^\W\d_]{3,}/.test(s.replace(/\{\d\}/g,'').replace(/\b(of|de)\b/g,'')),ph=gen?'(\\d+)':'(.+?)'; /* bare "{0} of {1}": numbers only, otherwise any text containing " de " was rewritten */
      var re=new RegExp('^'+esc(s).replace(/\\\{(\d)\\\}/g,ph)+'$');
      TPL.push({re:re,entry:entry});
    }else if(!MAP.hasOwnProperty(s))MAP[s]=entry;
  }
}
(window.I18N_EXTRA||[]).forEach(add); /* course-specific wording first, so it wins */
var FP=false,F1=0,F2=0;
D.forEach(function(e,i){if(e[0]==='Request access'&&!F1)F1=i;if(e[0]==='Wrong e-mail or password.')F2=i;});
/* UI labels follow the language chosen in the menu; only tutorials, warnings and instructions stay forced to Portuguese */
(function(){function ix(k){return D.findIndex(function(z){return z[0]===k;});}
 var R=[['My account','Receipts'],['I\'ve paid','Other'],['Next medal','All paid. Thank you!']],ex={'Talk to the school':1};
 R.forEach(function(r){var a=ix(r[0]),b=ix(r[1]);if(a<0||b<0)return;for(var i=a;i<=b;i++)D[i].nf=1;});
 ['My Profile','Game Mode','Change picture','Dark mode','Game mode','Help'].forEach(function(k){var i=ix(k);if(i>=0)D[i].nf=1;});
 D.forEach(function(e){if(ex[e[0]])e.nf=0;});
 ['Skip to content','Sign out','Check','Continue','Finish','Why?','Try again','Close','Redo','Continue →','Start over','Lesson {0} Check','Back to the stage','Exercise {0} of {1}','Lesson Check · Lesson {0}','Grammar Exercises · Lesson {0}','Workbook · Lesson {0}'].forEach(function(k){D.concat(X).forEach(function(e){if(e[0]===k)e.nf=1;});});})();
D.forEach(function(e,i){if(!e.nf&&(i<F1||(i>=F2&&i<D.findIndex(function(z){return z[0]==='Signed in:';}))))e.f=1;add(e);});
X.forEach(function(e){e.f=e.nf?0:1;add(e);});
TPL.sort(function(a,b){return b.re.source.length-a.re.source.length;});
/* Portuguese wording already present in the admin page */
function alias(pt,en){var e=MAP[en];if(e&&!MAP.hasOwnProperty(pt))MAP[pt]=e;}
alias('Alunos e liberação das lessons','Students and lesson release');
alias('Liberar até a Lesson','Release up to Lesson');
alias('Liberar até a Lesson ','Release up to Lesson');
alias('"Liberado até" é o número da última Lesson que o aluno pode abrir (0 a 206). Vale para texto, áudio, Lesson Checks e exercícios.','"Released up to" is the number of the last Lesson the student can open (0 to 206). It applies to text, audio, Lesson Checks and exercises.');
alias('Bloquear fecha o acesso na hora (o áudio já aberto pode tocar por até 2 horas). Para apagar uma conta de vez: Supabase, Authentication, Users, Delete.','Block closes access immediately (audio already opened may play for up to 2 hours). To delete an account for good: Supabase, Authentication, Users, Delete.');
alias('Escolha o Stage para ver as lessons dele. Cada célula mostra a melhor nota do aluno na lesson (pontos / total). Verde: 80% ou mais. Amarelo: 50% a 79%. Vermelho: abaixo de 50%.','Choose the Stage to see its lessons. Each cell shows the student’s best score in the lesson (points / total). Green: 80% or more. Yellow: 50% to 79%. Red: below 50%.');
alias('Conteúdo (texto, checks e exercícios)','Content (text, checks and exercises)');
alias('Importar de novo substitui o conteúdo existente com o mesmo número de lesson.','Importing again replaces the existing content with the same lesson number.');
alias('Escolha vários arquivos de uma vez (Ctrl+A na pasta). Os nomes devem ser como já estão:','Choose several files at once (Ctrl+A in the folder). The names must stay as they are:');
alias('Painel do professor','Teacher panel');

var lang=UI;
var PG=(location.pathname.split('/').pop()||'index.html').replace(/\.html$/,'');
var MODE=COURSE.i18nMode||((PG==='workbook'||PG==='placement')?'free':(PG==='check'||PG==='exercises')?'why':'lock');
FP=(UI==='en'&&MODE!=='free'); /* English course: student warnings, tutorials and exercise instructions always in Portuguese */
var HK=COURSE.whyKey||'callan-why',hint=(UI==='en')?'pt':'en';
try{var hs=localStorage.getItem(HK);if(hs==='en'||hs==='pt'||hs==='es')hint=hs;}catch(e){}
var PREFK=KEY+'-ui';
function pref(){var s=null;try{s=localStorage.getItem(PREFK);}catch(e){}return(s==='en'||s==='pt'||s==='es')?s:null;}
function detect(){
  if(MODE!=='free'){try{localStorage.removeItem(KEY);}catch(e){}return pref()||UI;}
  var s=null;try{s=localStorage.getItem(KEY);}catch(e){}
  if(s==='en'||s==='pt'||s==='es')return s;
  return 'en';
}
function refresh(){
  var bs=document.querySelectorAll('.lang-sel .lang-btn');
  for(var i=0;i<bs.length;i++){
    var b=bs[i],fr=b.parentNode.getAttribute('data-free')==='1'||b.parentNode.getAttribute('data-ui')==='1',cur=fr||MODE==='free'?lang:(MODE==='why'?hint:UI);
    b.setAttribute('aria-pressed',b.getAttribute('data-l')===cur?'true':'false');
  }
}
function after(){
  if(MODE==='free'){defLang('en');return;}
  try{localStorage.removeItem(KEY);}catch(e){}
  var base=pref()||UI;
  if(lang!==base){lang=base;apply();try{window.dispatchEvent(new CustomEvent('langchange',{detail:base}));}catch(e){}}
  refresh();
}
var IDX={en:0,pt:1,es:2};
function tr(s){
  if(!s)return s;
  var m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s),core=m[2];
  if(!core)return s;
  var e=MAP.hasOwnProperty(core)?MAP[core]:null,out=null;
  if(/^Answer as each question asks:.*;/.test(core))return m[1]+['Answer the question.','Responda à pergunta.','Responde a la pregunta.'][IDX[lang]]+m[3];
  if(e)out=e[(FP&&!pref()&&e.f&&lang==='en')?1:IDX[lang]];
  else{
    for(var i=0;i<TPL.length;i++){
      var r=TPL[i].re.exec(core);
      if(r){out=TPL[i].entry[(FP&&!pref()&&TPL[i].entry.f&&lang==='en')?1:IDX[lang]].replace(/\{(\d)\}/g,function(_,n){return r[+n+1]!==undefined?r[+n+1]:'';});break;}
    }
  }
  return out===null?s:m[1]+out+m[3];
}
function skip(n){
  var p=n.nodeType===1?n:n.parentNode;
  while(p&&p.nodeType===1){
    var t=p.tagName;
    if(t==='SCRIPT'||t==='STYLE'||t==='SVG'||t==='svg'||t==='TEXTAREA'||(p.id==='panels'&&!(FP&&!pref()))||p.id==='out'||p.hasAttribute('data-noi18n'))return true;
    p=p.parentNode;
  }
  return false;
}
var ATTRS=['aria-label','title','placeholder'];
function doEl(e){
  var i,a,v,t;
  if(e.nodeType!==1)return;
  for(i=0;i<ATTRS.length;i++){a=ATTRS[i];v=e.getAttribute(a);if(v){t=tr(v);if(t!==v)e.setAttribute(a,t);}}
}
function walk(root){
  if(!root||skip(root))return;
  if(root.nodeType===3){var v=root.data,t=tr(v);if(t!==v)root.data=t;return;}
  if(root.nodeType!==1)return;
  doEl(root);
  var c=root.firstChild;
  while(c){
    if(c.nodeType===3){var v2=c.data,t2=tr(v2);if(t2!==v2)c.data=t2;}
    else if(c.nodeType===1&&!skip(c))walk(c);
    c=c.nextSibling;
  }
}
function doTitle(){var t=document.title,fp=FP;FP=false;var n=tr(t);FP=fp;if(n!==t)document.title=n;} /* page titles are labels: never forced to Portuguese */
var obs=null,pend=false,queue=[];
function flush(){
  pend=false;var q=queue;queue=[];
  q.forEach(function(n){if(n.isConnected!==false)walk(n);});
  doTitle();
}
function onMut(list){
  list.forEach(function(m){
    if(m.type==='childList')m.addedNodes.forEach(function(n){queue.push(n);});
    else if(m.type==='characterData')queue.push(m.target);
    else if(m.type==='attributes')queue.push(m.target);
  });
  if(!pend){pend=true;(window.requestAnimationFrame||setTimeout)(flush);}
}
function apply(){
  document.documentElement.setAttribute('lang',lang==='pt'?'pt-BR':lang);
  walk(document.body);doTitle();
}
function setLang(l,force){
  if(!IDX.hasOwnProperty(l))return;
  if(MODE!=='free'&&!force){
    if(MODE==='why'){hint=l;try{localStorage.setItem(HK,l);}catch(e){}refresh();try{window.dispatchEvent(new CustomEvent('hintchange',{detail:l}));}catch(e){}}
    return;
  }
  lang=l;if(MODE==='free'||!force){try{localStorage.setItem(KEY,l);}catch(e){}}
  apply();refresh();
  try{window.dispatchEvent(new CustomEvent('langchange',{detail:l}));}catch(e){}
}
function setUi(l){
  if(!IDX.hasOwnProperty(l))return;
  try{localStorage.setItem(PREFK,l);if(MODE==='free')localStorage.setItem(KEY,l);}catch(e){}
  lang=l;apply();refresh();
  try{window.dispatchEvent(new CustomEvent('langchange',{detail:l}));}catch(e){}
}
function defLang(l){
  var s=null;try{s=localStorage.getItem(KEY);}catch(e){}
  if(s==='en'||s==='pt'||s==='es'||!IDX.hasOwnProperty(l)||l===lang)return;
  lang=l;apply();refresh();
  try{window.dispatchEvent(new CustomEvent('langchange',{detail:l}));}catch(e){}
}
var FL={
 gb:'<rect width="36" height="24" fill="#012169"/><path d="M0 0L36 24M36 0L0 24" stroke="#fff" stroke-width="4.5"/><path d="M0 0L36 24M36 0L0 24" stroke="#C8102E" stroke-width="2"/><path d="M18 0V24M0 12H36" stroke="#fff" stroke-width="8"/><path d="M18 0V24M0 12H36" stroke="#C8102E" stroke-width="4.8"/>',
 us:'<rect width="36" height="24" fill="#fff"/><g fill="#B22234"><rect y="0" width="36" height="1.85"/><rect y="3.7" width="36" height="1.85"/><rect y="7.4" width="36" height="1.85"/><rect y="11.1" width="36" height="1.85"/><rect y="14.8" width="36" height="1.85"/><rect y="18.5" width="36" height="1.85"/><rect y="22.15" width="36" height="1.85"/></g><rect width="14.4" height="12.9" fill="#3C3B6E"/>',
 br:'<rect width="36" height="24" fill="#009B3A"/><path d="M18 2.5L33 12L18 21.5L3 12Z" fill="#FEDF00"/><circle cx="18" cy="12" r="5.4" fill="#002776"/>',
 pt:'<rect width="36" height="24" fill="#FF0000"/><rect width="14.4" height="24" fill="#006600"/><circle cx="14.4" cy="12" r="5" fill="#FFCC00"/><circle cx="14.4" cy="12" r="3" fill="#FF0000"/><circle cx="14.4" cy="12" r="1.5" fill="#fff"/>',
 es:'<rect width="36" height="24" fill="#AA151B"/><rect y="6" width="36" height="12" fill="#F1BF00"/>',
 mx:'<rect width="36" height="24" fill="#fff"/><rect width="12" height="24" fill="#006847"/><rect x="24" width="12" height="24" fill="#CE1126"/><circle cx="18" cy="12" r="3.6" fill="#8C6B2F"/><circle cx="18" cy="12" r="2" fill="#006847"/>'
};
var PAIR={en:['gb','us',6,0],pt:['br','pt',6,8],es:['es','mx',6,9]};
function flagSVG(l,id){
  var P=PAIR[l];
  return '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false"><defs><clipPath id="c'+id+'"><circle cx="12" cy="12" r="11"/></clipPath><clipPath id="L'+id+'"><rect x="0" y="0" width="12" height="24"/></clipPath><clipPath id="R'+id+'"><rect x="12" y="0" width="12" height="24"/></clipPath></defs>'+
   '<g clip-path="url(#c'+id+')"><g clip-path="url(#L'+id+')"><g transform="translate(-'+P[2]+' 0)">'+FL[P[0]]+'</g></g><g clip-path="url(#R'+id+')"><g transform="translate('+(12-P[3])+' 0)">'+FL[P[1]]+'</g></g></g>'+
   '<line x1="12" y1="1" x2="12" y2="23" stroke="rgba(255,255,255,.85)" stroke-width=".6"/><circle cx="12" cy="12" r="11" fill="none" stroke="rgba(128,128,128,.8)" stroke-width="1"/></svg>';
}
var FLAGN=0;
function selector(free){
  var ui=(free==='ui');if(ui)free=false;
  var g=document.createElement('div');if(free)g.setAttribute('data-free','1');if(ui)g.setAttribute('data-ui','1');
  g.className='lang-sel';g.setAttribute('role','group');g.setAttribute('aria-label','Language');g.setAttribute('data-noi18n','1');
  LANGS.forEach(function(x){
    var b=document.createElement('button');b.type='button';b.className='lang-btn';b.setAttribute('data-l',x[0]);
    b.setAttribute('aria-label',x[1]);b.title=x[1];
    if(!free&&!ui&&MODE==='lock'&&x[0]!==UI){b.disabled=true;b.setAttribute('aria-disabled','true');}
    b.innerHTML=flagSVG(x[0],++FLAGN);
    b.addEventListener('click',function(){if(ui){setUi(x[0]);try{window.dispatchEvent(new CustomEvent('uilang',{detail:x[0]}));}catch(e){}}else setLang(x[0],!!free);});
    g.appendChild(b);
  });
  setTimeout(refresh,0);
  return g;
}
var css=document.createElement('style');
css.textContent='.lang-sel{display:inline-flex;gap:8px;align-items:center}'+
 '.lang-btn{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;min-width:44px;min-height:44px;padding:0;border:2px solid var(--line,#b8b8b8);border-radius:50%;background:var(--surface,var(--bg,#fff));cursor:pointer}'+
 '.lang-btn[aria-pressed="true"]{border-color:var(--accent,#111);box-shadow:0 0 0 2px var(--accent,#111)}'+
 '.lang-btn:not([aria-pressed="true"]){opacity:.9}.lang-btn:hover{opacity:1}'+
 '.lang-btn:focus-visible{outline:3px solid var(--accent,#111);outline-offset:2px}'+
 '.lang-btn:disabled{filter:grayscale(1);opacity:.4;cursor:not-allowed}.lang-btn:disabled:hover{opacity:.4}'+
 '.g-langrow{display:flex;justify-content:flex-end;margin:0 0 6px}';
document.head.appendChild(css);
lang=detect();
function start(){
  apply();
  obs=new MutationObserver(onMut);
  obs.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
window.I18N={ptx:function(s){if(UI!=='en')return s;var m=/^(\s*)([\s\S]*?)(\s*)$/.exec(String(s||'')),c=m[2];if(!c)return s;if(MAP.hasOwnProperty(c))return m[1]+MAP[c][1]+m[3];for(var i=0;i<TPL.length;i++){var r=TPL[i].re.exec(c);if(r)return m[1]+TPL[i].entry[1].replace(/\{(\d)\}/g,function(_,n){return r[+n+1]!==undefined?r[+n+1]:'';})+m[3];}return s;},pt:function(s){var c=String(s||'').trim();return MAP.hasOwnProperty(c)?MAP[c][1]:s;},flag:function(l){return flagSVG(l,++FLAGN);},def:defLang,t:tr,selector:selector,set:setLang,setUi:setUi,after:after,mode:MODE,get lang(){return lang;},get hasPref(){return !!pref();},get hint(){return MODE==='why'?hint:lang;}};
})();
