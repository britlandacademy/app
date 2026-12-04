/* Britland Prime: etiqueta, medalha, cartao do plano, tela "Meu plano e minhas vantagens", desistencia e animacao de boas-vindas.
   Dados: tabela public.prime (RLS: o proprio aluno e o professor). Acoes no servidor: funcao "prime" (activate, withdraw).
   Textos seguem o idioma do app (EN usa portugues nos avisos de pagamento; espanol/ usa espanhol). */
(function(){
'use strict';
if(window.Prime)return;
var ES=/\/espanol\//.test(location.pathname),L=ES?'es':'pt';
var BASE=(function(){try{var s=document.currentScript&&document.currentScript.src;if(s)return s.replace(/prime\.js(\?.*)?$/,'');}catch(e){}return ES?'../js/':'js/';})();
var LION='M117.9,977.8C111.8,968.8 108.4,966.6 97.5,964.5C76.5,960.5 67.3,950.4 67.7,931.6C67.9,924.6 67.4,918.6 66.5,915.1C58.8,885.0 57.1,849.7 62.1,819.1C63.5,810.5 62.1,808.8 56.1,811.5C47.7,815.2 47.4,813.3 53.6,793.9C58.7,777.8 61.0,767.2 61.0,759.9C61.0,753.5 64.1,750.1 73.5,746.5C108.6,733.1 118.5,717.7 120.0,674.5C120.9,651.5 122.0,643.5 126.6,626.8C129.0,618.0 128.9,617.9 114.4,617.5C71.4,616.4 43.7,584.8 43.6,537.0C43.4,486.0 60.3,462.1 137.5,404.0C191.2,363.6 209.6,342.5 215.5,314.3C223.3,277.7 189.8,247.4 157.9,262.1C148.5,266.4 148.0,267.1 146.5,279.2C144.5,294.2 141.3,302.4 133.0,312.8C123.4,325.0 115.0,327.5 115.0,318.0C115.0,312.9 112.5,313.8 104.9,321.5C92.0,334.8 70.4,342.5 54.7,339.6C46.5,338.1 46.3,335.3 53.8,326.4C61.7,316.8 64.8,311.8 72.9,294.4C80.4,278.5 80.7,276.8 75.9,275.1C70.1,273.1 73.4,263.2 82.8,254.8C92.4,246.2 108.9,242.6 121.6,246.5C128.8,248.7 132.3,248.4 139.0,245.0C193.7,217.4 248.9,259.7 237.0,320.1C230.4,353.4 208.3,380.0 151.5,423.0C92.5,467.6 74.7,489.5 71.0,521.8C65.0,574.7 123.4,607.4 153.0,567.6C169.2,545.8 184.9,534.1 224.2,514.7C293.3,480.4 311.9,461.6 341.6,396.0C358.7,358.2 356.5,359.8 371.1,374.3C382.3,385.4 391.2,392.2 405.5,400.2C452.3,426.7 467.0,441.8 475.6,472.3C477.1,477.3 478.6,481.9 479.1,482.4C482.3,485.9 491.9,474.3 500.7,456.3C509.6,438.2 511.5,439.3 519.6,467.2C526.9,492.5 526.5,499.0 517.3,505.3C503.5,514.7 502.9,517.6 515.1,516.6C524.8,515.8 527.3,516.8 530.1,522.9C534.8,532.9 536.4,533.1 551.7,525.4C565.3,518.7 563.3,518.3 585.7,531.2C648.5,567.4 672.1,570.7 718.5,549.9C738.8,540.8 748.1,542.1 754.8,555.1C760.5,566.2 757.1,570.5 744.9,567.5C736.8,565.5 728.3,566.1 724.8,569.0C721.6,571.5 723.7,573.6 730.3,574.5C751.7,577.4 759.5,588.0 752.9,605.5C748.6,617.0 744.9,617.8 736.4,608.9C729.8,602.2 721.2,597.4 713.8,596.4C701.0,594.7 697.8,599.4 708.8,603.9C725.5,610.8 729.7,619.5 720.8,628.4C717.9,631.3 713.2,636.3 710.4,639.5C703.6,647.1 697.9,647.2 685.9,639.9C678.5,635.5 678.5,635.5 665.9,635.5C652.0,635.5 655.0,636.5 633.0,624.8C627.2,621.7 625.0,621.2 614.0,620.1C572.8,616.0 540.9,607.3 498.2,588.6C474.0,577.9 472.8,577.7 455.9,580.6C440.2,583.4 438.3,582.0 440.2,569.0C442.8,550.6 432.3,524.2 418.9,515.3C412.9,511.4 412.2,512.9 414.8,523.7C421.7,552.3 418.6,569.6 403.1,589.0C397.9,595.4 397.0,598.0 399.2,599.7C402.9,602.6 419.0,605.7 438.9,607.4C456.4,608.8 456.9,611.5 441.0,619.5C427.0,626.5 416.6,629.1 371.5,636.4C339.5,641.7 324.0,646.3 303.2,656.6C288.3,664.1 287.0,664.1 287.0,656.5C287.0,650.1 290.5,639.8 296.6,628.2C302.5,617.0 302.2,614.8 295.4,618.5C278.7,627.5 262.8,654.9 259.5,680.3C252.2,737.3 231.9,773.9 198.4,790.6C185.9,796.8 184.1,794.0 192.5,781.4C201.9,767.5 206.9,753.0 202.4,753.0C201.5,753.0 197.3,756.0 193.1,759.7C181.7,769.7 173.3,774.7 153.5,783.5C129.9,793.9 125.7,797.7 121.6,812.0C115.5,833.7 119.0,867.7 130.1,894.1C134.1,903.4 135.0,906.5 134.8,910.5C134.5,915.4 134.5,915.4 143.3,919.0C161.6,926.3 167.2,936.4 168.7,964.6C169.4,978.8 166.3,981.8 159.4,973.5C157.0,970.5 153.6,968.0 149.4,965.9C141.7,962.3 140.4,960.5 139.6,952.3C138.0,935.3 124.8,920.3 110.9,919.7C102.5,919.4 103.7,922.9 114.2,929.1C122.2,933.8 124.7,941.5 126.7,966.5C127.6,979.1 122.9,985.1 117.9,977.8ZM479.6,967.4C474.8,964.0 474.7,964.0 463.4,964.0C442.9,964.0 423.4,958.4 415.8,950.3C414.4,948.8 408.9,941.2 403.8,933.5C375.6,891.7 371.5,887.4 367.7,895.3C364.8,901.5 361.0,899.8 355.3,890.0C351.1,882.6 342.9,872.2 332.8,861.1C312.5,839.1 309.7,828.0 320.6,814.1C341.6,787.2 336.5,761.2 304.8,734.4C288.8,720.8 288.3,717.4 299.5,703.2C314.8,683.9 333.8,673.8 367.5,667.0C399.4,660.5 398.7,660.4 410.0,677.7C426.1,702.1 433.7,719.5 436.0,737.2C438.4,755.2 436.0,759.8 428.5,751.6C422.6,745.2 421.5,746.1 420.5,758.1C419.6,770.6 417.0,779.0 409.6,793.8C397.7,817.6 396.2,823.8 399.4,835.5C404.7,855.4 428.8,884.7 454.0,901.8C463.6,908.4 464.8,910.7 460.6,914.7C456.5,918.4 457.3,919.6 468.0,925.0C483.9,933.2 489.8,941.9 490.8,958.6C491.5,971.7 488.8,973.8 479.6,967.4ZM199.5,968.0C198.5,966.9 194.8,964.7 191.4,963.0C184.1,959.6 182.8,957.9 180.6,948.6C178.7,940.7 175.4,933.9 169.7,925.8C164.7,918.7 165.4,917.0 173.5,917.0C185.1,917.0 197.0,926.8 198.2,937.2C198.5,940.1 200.0,943.5 202.3,946.9C207.6,954.5 209.5,963.3 207.0,968.1C205.6,970.6 201.8,970.5 199.5,968.0ZM522.0,966.1C520.6,965.1 517.4,963.5 514.8,962.5C509.0,960.3 507.7,958.9 505.5,952.0C502.5,942.5 497.8,934.8 490.4,927.5C479.2,916.2 479.9,913.0 493.8,913.0C503.1,913.0 509.3,916.0 515.9,923.7C532.0,942.4 537.0,977.0 522.0,966.1ZM553.4,957.5C546.3,954.2 546.3,954.2 542.6,945.3C538.0,934.3 534.5,928.9 528.0,922.5C521.1,915.7 521.4,912.0 528.8,912.0C535.8,912.1 542.6,917.5 548.2,927.5C550.4,931.3 553.4,934.9 556.9,937.5C562.9,942.1 564.4,944.4 566.1,951.6C568.4,961.5 565.1,963.0 553.4,957.5ZM725.0,655.8C717.6,643.8 717.0,639.2 722.2,635.6C726.9,632.3 730.6,634.2 732.9,640.9C736.7,652.5 730.4,664.5 725.0,655.8ZM765.3,621.1C757.0,615.1 755.2,609.8 759.7,604.8C764.5,599.5 774.0,609.0 774.0,619.1C774.0,624.0 770.4,624.8 765.3,621.1ZM771.5,573.4C766.5,571.6 765.0,569.6 765.0,564.9C765.0,557.5 770.5,557.3 777.8,564.5C785.6,572.3 782.0,577.3 771.5,573.4ZM554.2,491.8C553.7,491.1 552.7,486.0 552.0,480.5C547.4,441.3 536.2,413.1 513.9,385.0C505.0,373.7 498.2,367.5 457.5,332.9C417.9,299.2 398.6,273.7 392.5,246.7C388.6,229.6 384.4,232.8 386.1,251.5C389.1,283.5 399.3,301.2 435.5,336.8C460.6,361.6 468.3,370.6 473.9,381.9C485.2,404.2 487.2,432.7 476.7,419.6C468.1,409.0 464.6,405.4 456.7,399.1C452.0,395.3 443.5,389.6 437.8,386.5C405.8,368.7 406.0,368.8 394.8,358.1C371.7,336.0 360.8,315.2 354.0,280.5C349.7,258.4 347.2,265.3 346.1,303.0C345.2,331.9 344.0,337.5 335.6,352.2C328.8,364.3 326.7,363.3 325.5,347.0C324.8,337.8 323.5,330.0 319.7,312.0C309.1,262.2 321.6,214.7 356.7,171.9C368.7,157.3 369.3,155.0 360.4,158.9C345.8,165.4 330.2,181.1 311.6,207.9C300.3,224.2 297.8,222.7 301.5,201.9C307.6,166.7 327.9,132.5 354.4,112.8C361.7,107.4 388.7,93.0 391.6,93.0C392.2,93.0 393.3,92.3 394.0,91.4C397.2,87.7 391.7,86.2 367.0,84.2C353.1,83.1 355.2,78.7 375.3,67.2C407.8,48.7 448.4,44.0 480.9,55.1C493.9,59.6 490.2,51.6 474.5,41.1C462.4,33.0 464.7,30.2 481.7,32.5C512.9,36.7 534.7,48.3 550.1,68.9C554.4,74.8 556.2,72.8 555.4,63.2C554.4,51.1 560.6,50.2 570.5,61.2C589.7,82.4 581.8,118.2 562.5,98.0C559.2,94.6 556.1,94.2 553.7,96.8C550.5,100.4 551.6,102.6 558.0,105.0C568.7,109.0 599.6,128.4 604.3,133.9C605.7,135.6 607.3,139.3 608.0,142.4C609.3,148.8 612.7,152.4 625.5,161.0C649.8,177.3 662.0,187.1 662.0,190.3C661.9,195.7 648.4,197.8 633.8,194.8C619.2,191.8 620.9,202.1 636.5,210.9C645.8,216.2 648.7,225.5 644.1,235.6C639.2,246.4 614.5,258.0 596.3,258.0C583.2,258.0 579.3,261.4 585.4,267.5C590.6,272.7 600.6,271.5 621.9,263.0C635.7,257.5 639.2,257.1 642.3,260.2C648.0,265.9 648.7,287.3 643.5,296.8C636.0,310.6 629.7,311.3 612.9,300.3C608.8,297.6 601.3,293.9 596.4,292.1C583.9,287.4 577.0,283.7 573.3,279.8C562.6,268.6 562.5,248.6 573.1,223.3C575.1,218.5 573.3,217.3 568.2,219.9C559.5,224.3 549.0,237.4 543.8,250.4C539.2,261.6 537.5,261.7 526.7,251.2C505.2,230.4 494.8,208.8 496.4,187.9C497.4,174.7 495.3,175.3 483.3,191.4C471.8,206.9 470.0,206.4 469.2,187.3C468.5,168.3 473.8,153.0 485.9,139.7C494.0,130.7 494.0,130.5 481.7,123.2C465.7,113.7 460.2,112.1 455.3,115.5C450.4,118.9 449.8,130.8 454.0,140.3C457.9,149.2 454.7,152.4 446.5,147.7C435.4,141.4 429.7,121.4 435.7,110.0C444.3,93.7 460.6,91.7 483.5,104.0C504.3,115.1 512.3,109.9 497.2,95.0C471.5,69.7 431.1,72.9 418.0,101.3C410.2,118.2 411.2,135.2 420.8,149.2C425.5,156.1 425.6,157.5 421.2,166.5C410.2,189.1 408.9,212.9 419.5,195.6C432.7,174.3 440.7,171.7 437.0,190.1C432.9,209.8 435.1,230.4 443.0,246.1C449.0,257.8 451.9,256.6 450.1,243.1C447.7,226.1 450.2,226.0 458.5,242.7C465.4,256.4 472.2,265.5 480.8,272.3C491.4,280.6 492.8,278.9 488.1,263.2C480.9,239.0 483.8,230.5 493.2,248.0C502.8,265.6 513.1,277.6 535.0,296.5C548.5,308.2 565.7,326.2 572.0,335.2C581.2,348.5 583.8,343.4 578.0,323.6C573.9,310.0 577.1,309.5 589.1,321.8C616.8,350.3 625.2,408.3 607.5,447.8C602.7,458.5 601.0,457.2 598.1,440.5C593.1,412.3 581.1,386.1 563.5,365.0C552.4,351.7 544.6,348.7 552.2,360.6C577.7,400.7 582.5,450.5 563.8,484.0C558.9,492.8 556.6,494.7 554.2,491.8ZM629.3,475.4C629.0,474.4 630.1,469.2 631.9,463.8C638.3,444.3 643.0,419.6 643.0,405.0C643.0,394.4 643.5,393.8 660.0,384.0C712.6,352.8 745.3,319.7 769.0,274.1C783.2,246.7 805.0,234.6 815.4,248.3C821.3,256.1 820.1,260.1 810.6,264.4C799.3,269.6 791.0,280.2 799.0,279.2C816.8,277.1 825.4,283.5 825.5,298.6C825.5,308.7 820.9,312.0 806.7,312.0C792.4,312.0 778.6,322.4 788.7,325.6C797.9,328.4 800.4,332.5 799.8,343.1C799.2,353.7 794.0,358.0 781.7,358.0C769.9,358.0 763.1,363.1 754.0,379.0C729.2,421.9 684.5,477.5 678.0,473.5C676.4,472.5 676.8,469.9 680.0,461.2C684.5,448.8 683.4,445.0 676.7,450.4C655.5,467.6 631.2,480.4 629.3,475.4ZM832.5,296.7C828.5,292.7 828.2,290.8 831.0,288.0C834.2,284.8 842.1,287.5 846.4,293.3C851.4,300.1 838.9,303.1 832.5,296.7ZM826.2,253.5C817.7,246.4 828.0,240.3 838.5,246.3C844.1,249.5 844.4,252.5 839.3,253.9C830.3,256.3 829.5,256.3 826.2,253.5ZM650.0,240.0C648.2,236.6 654.2,222.0 657.4,222.0C660.4,222.0 661.2,224.7 660.1,230.2C658.0,240.1 652.8,245.2 650.0,240.0ZM587.0,168.2C587.0,167.8 585.7,165.4 584.2,162.9C582.7,160.5 580.8,156.9 580.0,155.0C577.1,147.5 572.5,145.0 561.5,145.0C556.0,145.0 542.8,147.8 540.1,149.4C533.7,153.4 550.6,163.2 567.0,165.2C572.2,165.8 577.8,166.9 579.5,167.6C582.9,169.1 587.0,169.4 587.0,168.2Z';
var TX={
 pt:{tag:'Britland Prime · {n} meses',guar:'{d} dias de garantia · até {a}',sub:'cartão final {l} · desconto de {o}% ativo',save:'você economiza {o}%',mo:'/ mês',plan:'Meu plano',cancel:'Cancelar',
  title:'Meu plano e minhas vantagens',cyc:'Ciclo Prime até {a}',r1:'Plano',r2:'Valor mensal',r3:'Valor sem desconto',r4:'Contratado em',r5:'Ciclo até',r6:'Cartão',
  a1:'Desconto de {o}% na mensalidade durante todo o ciclo',a2:'Medalha Britland Prime no seu perfil',pub:'Mostrar a medalha no meu perfil público',
  avista:'Você pagou à vista e economizou {o}% · válido até {a}',paid:'pago à vista',rT:'Total pago',rP:'Pagamento',pV:'À vista',a1v:'Desconto de {o}% já aplicado no valor do ciclo',w1v:'Você está dentro do prazo de garantia. O cancelamento é gratuito e o valor pago é devolvido pelo professor.',w2v:'Tem certeza? O valor pago será devolvido e o Prime termina agora.',
  late:'Seu compromisso vai até {a}. Para pedir a liberação antes do fim, fale com o professor.',talk:'Falar com o professor',close:'Fechar',
  wd:'Cancelar a contratação',keep:'Quero continuar com o plano',yes:'Sim, cancelar a contratação',
  w1:'Você está dentro do prazo de garantia. O cancelamento é gratuito: o cartão guardado é removido e a mensalidade volta ao valor de {f}.',
  w2:'Tem certeza? O desconto de {o}% será encerrado agora e a fidelidade deixa de valer.',wt2:'Confirmar o cancelamento',
  ok:'Contratação cancelada. Sua mensalidade continua normal, sem fidelidade.',err:'Não foi possível cancelar agora. Tente de novo ou fale com o professor.',
  wel:'Bem-vindo ao Britland Prime',wel2:'Seu desconto de {o}% já está ativo.',since:'SINCE',wa:'Olá! Sou {n}, aluno(a) da Britland Academy. Quero falar sobre o meu plano Britland Prime.'},
 es:{tag:'Britland Prime · {n} meses',guar:'{d} días de garantía · hasta {a}',sub:'tarjeta terminada en {l} · descuento del {o}% activo',save:'ahorras el {o}%',mo:'/ mes',plan:'Mi plan',cancel:'Cancelar',
  title:'Mi plan y mis ventajas',cyc:'Ciclo Prime hasta {a}',r1:'Plan',r2:'Valor mensual',r3:'Valor sin descuento',r4:'Contratado el',r5:'Ciclo hasta',r6:'Tarjeta',
  a1:'Descuento del {o}% en la mensualidad durante todo el ciclo',a2:'Medalla Britland Prime en tu perfil',pub:'Mostrar la medalla en mi perfil público',
  avista:'Pagaste al contado y ahorraste el {o}% · válido hasta el {a}',paid:'pagado al contado',rT:'Total pagado',rP:'Pago',pV:'Al contado',a1v:'Descuento del {o}% ya aplicado en el valor del ciclo',w1v:'Estás dentro del plazo de garantía. La cancelación es gratuita y el profesor te devuelve el valor pagado.',w2v:'¿Seguro? Se devolverá el valor pagado y el Prime termina ahora.',
  late:'Tu compromiso va hasta el {a}. Para pedir la liberación antes del final, habla con el profesor.',talk:'Hablar con el profesor',close:'Cerrar',
  wd:'Cancelar la contratación',keep:'Quiero continuar con el plan',yes:'Sí, cancelar la contratación',
  w1:'Estás dentro del plazo de garantía. La cancelación es gratuita: la tarjeta guardada se elimina y la mensualidad vuelve al valor de {f}.',
  w2:'¿Seguro? El descuento del {o}% termina ahora y la permanencia deja de valer.',wt2:'Confirmar la cancelación',
  ok:'Contratación cancelada. Tu mensualidad sigue normal, sin permanencia.',err:'No fue posible cancelar ahora. Inténtalo de nuevo o habla con el profesor.',
  wel:'Bienvenido a Britland Prime',wel2:'Tu descuento del {o}% ya está activo.',since:'DESDE',wa:'¡Hola! Soy {n}, alumno(a) de Britland Academy. Quiero hablar sobre mi plan Britland Prime.'}};
function T(k,o){var s=TX[L][k]||'';if(o)Object.keys(o).forEach(function(x){s=s.split('{'+x+'}').join(o[x]);});return s;}
function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!==undefined&&x!==null)n.textContent=x;return n;}
function fd(iso){if(!iso)return '';var p=String(iso).slice(0,10).split('-');return p[2]+'/'+p[1]+'/'+p[0];}
function brl(c){return 'R$ '+(c/100).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});}
function calm(){return document.documentElement.classList.contains('fx-off')||(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)||(window.BLLow&&BLLow());}
function lion(cls){return '<svg class="'+(cls||'')+'" viewBox="0 0 880 1020" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="'+LION+'"/></svg>';}

function css(){if(document.getElementById('pr-css'))return;var s=el('style');s.id='pr-css';
s.textContent='@font-face{font-family:BLPrime;font-weight:700;font-style:normal;font-display:swap;src:url('+BASE+'fonts/libre-baskerville-700.woff) format("woff")}'+
'.pr-tag{display:inline-flex;align-items:center;gap:6px;white-space:nowrap;border-radius:999px;padding:3px 11px 3px 8px;font-weight:700;font-size:.74rem;line-height:1.3;vertical-align:middle}'+
'.pr-tag svg{width:14px;height:16.2px;flex:none}.pr-tag.t12{background:linear-gradient(135deg,#f7dc7a,#d9a92f 55%,#9c7314);color:#111}.pr-tag.t6{background:#0e1a3d;color:#f1cf62;border:1.5px solid #d9a92f}'+
'.pr-card{background:var(--card,#112147);border:1px solid var(--line,#24386b);border-radius:16px;padding:14px;margin:10px 0}'+
'.pr-g{display:inline-block;background:var(--ok-bg,#16301f);color:var(--ok,#7fd29a);border-radius:999px;padding:2px 11px;font-size:.78rem;font-weight:700;margin-bottom:8px}'+
'.pr-t{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.pr-t b{font-family:var(--font-serif,serif);font-size:1.15rem}'+
'.pr-s{color:var(--muted,#a9b3cc);font-size:.85rem;margin-top:6px}.pr-p{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:10px}.pr-p b{font-size:1.25rem}.pr-p small{color:var(--muted,#a9b3cc)}'+
'.pr-sv{background:var(--ok-bg,#16301f);color:var(--ok,#7fd29a);border-radius:999px;padding:2px 10px;font-size:.76rem;font-weight:700}'+
'.pr-b{display:flex;gap:8px;margin-top:12px}.pr-b button,.pr-dl button,.pr-sc button.pr-btn{flex:1;border-radius:999px!important;padding:11px 14px;font:inherit;font-weight:700;cursor:pointer;border:2px solid var(--accent,#f5c542)}'+
'.pr-b .gold,.pr-dl .gold,.pr-sc .gold{background:var(--accent,#f5c542);color:#111}.pr-b .out,.pr-dl .out,.pr-sc .out{background:transparent;color:var(--accent,#f5c542)}'+
'.pr-ov{position:fixed;inset:0;z-index:99500;background:rgba(4,9,24,.72);display:flex;align-items:center;justify-content:center;padding:18px}'+
'.pr-dl{background:var(--card,#112147);color:var(--ink,#f3f4f6);border:1px solid var(--line,#24386b);border-radius:16px;padding:20px;width:min(420px,100%)}.pr-dl h3{margin:0 0 10px;font-family:var(--font-serif,serif)}.pr-dl p{margin:0 0 8px;line-height:1.45}.pr-dl .pr-b{flex-direction:column}'+
'.pr-sc{position:fixed;inset:0;z-index:99400;background:var(--bg,#0b1631);color:var(--ink,#f3f4f6);overflow-y:auto;padding:calc(env(safe-area-inset-top,0px) + 18px) 16px calc(env(safe-area-inset-bottom,0px) + 24px)}'+
'.pr-sc .in{width:min(480px,100%);margin:0 auto}.pr-sc h2{font-family:var(--font-serif,serif);text-align:center;margin:6px 0 4px}.pr-sc .md{display:flex;justify-content:center;margin:10px 0 4px}.pr-sc .md svg{width:190px;height:190px}'+
'.pr-sc .cy{text-align:center;color:var(--muted,#a9b3cc);margin-bottom:14px}.pr-rows{background:var(--card,#112147);border:1px solid var(--line,#24386b);border-radius:14px;padding:4px 14px}.pr-rows div{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid var(--line,#24386b)}.pr-rows div:last-child{border:0}.pr-rows span{color:var(--muted,#a9b3cc)}'+
'.pr-adv{margin:12px 0;padding:0;list-style:none}.pr-adv li{display:flex;gap:8px;align-items:flex-start;margin:6px 0}.pr-adv svg{width:18px;height:18px;flex:none;stroke:var(--ok,#7fd29a);fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;margin-top:2px}'+
'.pr-tg{display:flex;gap:10px;align-items:center;margin:12px 0}.pr-tg input{width:20px;height:20px;accent-color:var(--accent,#f5c542)}.pr-sc .pr-b{margin-top:14px}.pr-note{color:var(--muted,#a9b3cc);font-size:.9rem;line-height:1.45;margin:12px 0}'+
'.pr-fly{position:fixed;left:0;top:0;width:200px;height:200px;z-index:99800;pointer-events:none;opacity:0;transform-origin:50% 50%}.pr-fly svg{width:200px;height:200px;display:block;overflow:visible}'+
'.pr-wv{position:fixed;inset:0;z-index:99700;background:rgba(4,9,24,.86);opacity:0;pointer-events:none}'+
'.pr-wm{position:fixed;left:0;right:0;top:calc(50% + 150px);z-index:99900;text-align:center;color:#f3f4f6;opacity:0;pointer-events:none;padding:0 20px}.pr-wm b{display:block;font-family:var(--font-serif,serif);font-size:1.3rem}.pr-wm span{color:#cbd3e6}'+
'.pr-mini{display:inline-block;vertical-align:middle;width:22px;height:22px;margin-left:6px}.pr-mini svg{width:22px;height:22px;display:block}';
document.head.appendChild(s);}

var UID=0;
function tag(months){var s=el('span','pr-tag '+(months===12?'t12':'t6'));s.innerHTML=lion('pr-lion');s.appendChild(document.createTextNode(T('tag',{n:months})));return s;}
/* medalha plana: disco dourado (12 meses) ou azul com anel dourado (6 meses), leao, PRIME e "SINCE ano" */
function medal(months,since){
  var g12=months===12,id='prg'+(++UID),ink=g12?'#111':'#f1cf62',ring=g12?'#111':'#d9a92f',
      fill=g12?'url(#'+id+')':'#0e1a3d';
  return '<svg viewBox="0 0 160 160" aria-hidden="true"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7dc7a"/><stop offset=".55" stop-color="#d9a92f"/><stop offset="1" stop-color="#9c7314"/></linearGradient></defs>'+
  '<g class="pm-d"><circle cx="80" cy="80" r="76" fill="'+fill+'" stroke="#d9a92f" stroke-width="3"/><circle cx="80" cy="80" r="67" fill="none" stroke="'+ring+'" stroke-opacity="'+(g12?'.55':'.8')+'" stroke-width="1.2"/></g>'+
  '<g class="pm-d"><text x="81.5" y="104" text-anchor="middle" font-family="BLPrime,Georgia,serif" font-weight="700" font-size="21" letter-spacing="3" fill="'+ink+'">PRIME</text>'+
  '<line x1="52" y1="112" x2="108" y2="112" stroke="'+ink+'" stroke-opacity=".5"/>'+
  '<text x="80.9" y="128" text-anchor="middle" font-family="BLPrime,Georgia,serif" font-weight="700" font-size="9.5" letter-spacing="1.8" fill="'+ink+'">'+T('since')+' '+since+'</text></g>'+
  '<g class="pm-l" transform="translate(56,30) scale(.05454)" style="color:'+ink+'"><path fill="currentColor" fill-rule="evenodd" d="'+LION+'"/></g></svg>';}
function mini(months,since){var s=el('span','pr-mini');css();s.innerHTML=medal(months,since);return s;}

async function load(sb){
  try{var q=await sb.from('prime').select('*').eq('status','active').maybeSingle();return q&&!q.error?q.data:null;}catch(e){return null;}}
function inWindow(p){var t=new Date(Date.now()-3*36e5).toISOString().slice(0,10);return !!p.window_ends&&t<=p.window_ends;}

function dialog(build){css();var ov=el('div','pr-ov'),dl=el('div','pr-dl');ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');dl.setAttribute('data-noi18n','1');ov.appendChild(dl);
  var close=function(){ov.remove();};build(dl,close);ov.addEventListener('click',function(e){if(e.target===ov)close();});document.body.appendChild(ov);}
function btn(cls,txt,fn){var b=el('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b;}

function withdraw(sb,p,done){
  var step=1;
  dialog(function(dl,close){
    function draw(){dl.textContent='';
      dl.appendChild(el('h3','',step===1?T('wd'):T('wt2')));
      if(step===1){dl.appendChild(el('p','',(p.via==='avista'?T('w1v'):T('w1',{f:brl(p.full_cents||0)}))));
        dl.appendChild(el('p','',p.plan+' · Britland Prime '+p.months+(p.via==='avista'?'':' · '+brl(p.value_cents||0)+' '+T('mo'))+' · '+fd(String(p.started_at).slice(0,10))));}
      else dl.appendChild(el('p','',p.via==='avista'?T('w2v'):T('w2',{o:p.discount})));
      var msg=el('p','');msg.style.color='var(--bad,#ff8a80)';dl.appendChild(msg);
      var row=el('div','pr-b');
      row.appendChild(btn('gold',T('keep'),close));
      row.appendChild(btn('out',step===1?T('wd'):T('yes'),async function(ev){
        if(step===1){step=2;draw();return;}
        var b=ev.currentTarget;b.disabled=true;msg.textContent='';
        try{var r=await sb.functions.invoke('prime',{body:{action:'withdraw'}});if(!r||!r.data||!r.data.ok)throw 0;
          close();var sc=document.querySelector('.pr-sc');if(sc)sc.remove();
          if(window.BL_DLG&&BL_DLG.alert)BL_DLG.alert(T('ok'));if(done)done();}
        catch(e){b.disabled=false;msg.textContent=T('err');}}));
      dl.appendChild(row);}
    draw();});}

function plan(ctx,p,done){
  css();var sb=ctx.sb,sc=el('div','pr-sc'),inn=el('div','in');sc.setAttribute('data-noi18n','1');sc.appendChild(inn);
  inn.appendChild(el('h2','',T('title')));
  var md=el('div','md');md.innerHTML=medal(p.months,p.since_year);inn.appendChild(md);
  inn.appendChild(el('div','cy',T('cyc',{a:fd(p.ends_at)})));
  var rows=el('div','pr-rows');
  (p.via==='avista'?[[T('r1'),p.plan+' · Britland Prime '+p.months],[T('rP'),T('pV')]].concat(p.value_cents?[[T('rT'),brl(p.value_cents)]]:[]).concat([[T('r4'),fd(String(p.started_at).slice(0,10))],[T('r5'),fd(p.ends_at)]]):
   [[T('r1'),p.plan+' · Britland Prime '+p.months],[T('r2'),brl(p.value_cents||0)+' '+T('mo')],[T('r3'),brl(p.full_cents||0)],[T('r4'),fd(String(p.started_at).slice(0,10))],[T('r5'),fd(p.ends_at)],[T('r6'),(p.card_brand?String(p.card_brand).toUpperCase()+' ':'')+(p.card_last4?'· '+p.card_last4:'')]]).forEach(function(r){
    var d=el('div');d.appendChild(el('span','',r[0]));d.appendChild(el('b','',r[1]));rows.appendChild(d);});inn.appendChild(rows);
  var ul=el('ul','pr-adv'),ck='<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  [T(p.via==='avista'?'a1v':'a1',{o:p.discount}),T('a2')].forEach(function(t){var li=el('li');li.innerHTML=ck;li.appendChild(el('span','',t));ul.appendChild(li);});inn.appendChild(ul);
  var tg=el('label','pr-tg'),cb=el('input');cb.type='checkbox';cb.checked=!p.hide_public;tg.appendChild(cb);tg.appendChild(el('span','',T('pub')));inn.appendChild(tg);
  cb.addEventListener('change',function(){try{sb.rpc('prime_set_hidden',{p_hide:!cb.checked});}catch(e){}p.hide_public=!cb.checked;});
  var row=el('div','pr-b');
  if(inWindow(p))row.appendChild(btn('out pr-btn',T('wd'),function(){withdraw(sb,p,function(){sc.remove();if(done)done();});}));
  else{inn.appendChild(el('p','pr-note',T('late',{a:fd(p.ends_at)})));
    var a=el('a','pr-btn gold',T('talk'));a.style.cssText='flex:1;text-align:center;text-decoration:none;border-radius:999px;padding:11px 14px;font-weight:700;background:var(--accent,#f5c542);color:#111;border:2px solid var(--accent,#f5c542)';
    a.href='https://wa.me/5511914881274?text='+encodeURIComponent(T('wa',{n:(ctx.profile&&ctx.profile.name)||''}));a.target='_blank';a.rel='noopener';row.appendChild(a);}
  row.appendChild(btn('gold pr-btn',T('close'),function(){sc.remove();}));inn.appendChild(row);
  document.body.appendChild(sc);}

/* cartao do plano (layout C): faixa de garantia, nome real do plano + etiqueta, cartao e desconto, preco, botoes */
function card(p,ctx,done){
  css();var c=el('div','pr-card');c.setAttribute('data-noi18n','1');
  if(inWindow(p))c.appendChild(el('div','pr-g',T('guar',{d:p.window_days,a:fd(p.window_ends)})));
  var t=el('div','pr-t');t.appendChild(el('b','',p.plan));t.appendChild(tag(p.months));c.appendChild(t);
  var av=p.via==='avista';
  c.appendChild(el('div','pr-s',av?T('avista',{o:p.discount,a:fd(p.ends_at)}):T('sub',{l:p.card_last4||'····',o:p.discount})));
  if(!av||p.value_cents){var pr=el('div','pr-p');pr.appendChild(el('b','',brl(p.value_cents||0)));pr.appendChild(el('small','',av?T('paid'):T('mo')));if(!av)pr.appendChild(el('span','pr-sv',T('save',{o:p.discount})));c.appendChild(pr);}
  var row=el('div','pr-b');row.appendChild(btn('gold',T('plan'),function(){plan(ctx,p,done);}));
  if(inWindow(p))row.appendChild(btn('out',T('cancel'),function(){withdraw(ctx.sb,p,done);}));
  c.appendChild(row);return c;}

/* animacao de boas-vindas (sem som, sem clarao, sem quique): medalha grande -> centro -> voa em linha reta ate a etiqueta; so o leao pousa */
var pending=null,busy=false;
function activated(p){pending=p;var n=0,iv=setInterval(function(){n++;var tg=document.querySelector('.pr-card .pr-tag');
  if(tg&&pending&&tg.offsetParent!==null){clearInterval(iv);var q=pending;pending=null;setTimeout(function(){welcome(q);},400);}else if(n>1200){clearInterval(iv);pending=null;}},500);}
function buzz(){try{navigator.vibrate&&navigator.vibrate(30);}catch(e){}}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms);});}
async function welcome(p){
  if(busy)return;busy=true;css();
  var tg=document.querySelector('.pr-card .pr-tag');
  if(!tg){busy=false;return;}
  try{tg.scrollIntoView({block:'center',behavior:calm()?'auto':'smooth'});await sleep(calm()?0:450);}catch(e){}
  var ov=el('div','pr-wv'),mw=el('div','pr-fly'),msg=el('div','pr-wm');mw.innerHTML=medal(p.months,p.since_year);
  msg.innerHTML='<b></b><span></span>';msg.firstChild.textContent=T('wel');msg.lastChild.textContent=T('wel2',{o:p.discount});
  document.body.append(ov,mw,msg);
  var A=function(e,k,o){return e.animate(k,Object.assign({fill:'forwards'},o)).finished;};
  var W=innerWidth,H=innerHeight,cx=W/2,cy=H/2-20,place=function(x,y,s){return 'translate('+(x-100)+'px,'+(y-100)+'px) scale('+s+')';};
  var lt=tg.querySelector('.pr-lion');
  try{
    if(calm()){
      mw.style.transform=place(cx,cy,1.1);await A(mw,[{opacity:0},{opacity:1}],{duration:400});
      await A(msg,[{opacity:0},{opacity:1}],{duration:300});await sleep(900);
      await A(mw,[{opacity:1},{opacity:0}],{duration:300});await A(msg,[{opacity:1},{opacity:0}],{duration:300});
      buzz();return;}
    var big=W*1.3/200,mid=1.1;
    tg.style.visibility='hidden';
    mw.style.transform=place(cx,cy,big);
    await Promise.all([A(ov,[{opacity:0},{opacity:1}],{duration:300}),A(mw,[{opacity:0},{opacity:1}],{duration:300})]);
    await sleep(200);
    await A(mw,[{transform:place(cx,cy,big)},{transform:place(cx,cy,mid)}],{duration:1000,easing:'ease-in-out'});
    await A(msg,[{opacity:0},{opacity:1}],{duration:250});await sleep(500);
    var r=lt.getBoundingClientRect(),ts=r.height/69.5,tx=r.left+r.width/2,ty=r.top+r.height/2+27.7*ts,fade=[{opacity:1},{opacity:0}];
    var ds=mw.querySelectorAll('.pm-d'),fs=[];for(var i=0;i<ds.length;i++)fs.push(A(ds[i],fade,{duration:560,delay:120}));
    await Promise.all([A(mw,[{transform:place(cx,cy,mid)},{transform:place(tx,ty,ts)}],{duration:800,easing:'ease-in-out'}),A(ov,[{opacity:1},{opacity:0}],{duration:800}),A(msg,fade,{duration:400})].concat(fs));
    tg.style.visibility='visible';buzz();
  }catch(e){}
  finally{tg.style.visibility='visible';ov.remove();mw.remove();msg.remove();busy=false;}}

window.Prime={load:load,card:card,tag:tag,medal:medal,mini:mini,plan:plan,withdraw:withdraw,activated:activated,welcome:welcome,inWindow:inWindow};
})();
