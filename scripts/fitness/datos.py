# Contenido de las guías y los pines de Velan's Fitness.
# Las calorías salen siempre de la base de la app (foods.json), nunca escritas a mano.
import json
F = json.load(open('/home/claude/foods.json'))

def k(i): return F[i]['k']
def it(i, nombre=None, racion=None):
    f = F[i]
    return {'id': i, 'n': nombre or f['n'], 'k': f['k'], 'po': racion or f['po'], 'p': f['p'], 'c': f['c'], 'f': f['f']}
def combo(nombre, ids, nota=''):
    return {'n': nombre, 'ids': ids, 'k': sum(k(i) for i in ids), 'partes': [F[i]['n'] for i in ids], 'nota': nota}

GUIAS = [
 {
  'slug': 'calorias-bebidas-bar',
  'titulo': 'Calorías de lo que pides en el bar: cañas, vino, vermut y cafés',
  'h1': '¿Cuántas calorías tiene lo que pides en el bar?',
  'desc': 'Calorías de una caña, un tercio, una copa de vino, un vermut, un gin tonic y los cafés más pedidos en España, por ración real de bar.',
  'intro': 'Las bebidas son las calorías que menos se ven: no llenan, se piden sin pensar y en una tarde de bar pueden sumar más que la cena. Estas son las raciones que te sirven de verdad, no las de la etiqueta.',
  'tabla_titulo': 'Bebidas de bar por ración',
  'tabla': [it(i) for i in ['agua','cafe-solo','cola-zero','cortado','cerveza-sin','cafe-leche','cana','cafe-bombon','vino-blanco','tinto-verano','vino-tinto','cola','tercio','vermut','horchata','gintonic','chocolate-taza']],
  'claves': [
    f'Una caña son unas {k("cana")} kcal; un tercio, {k("tercio")}. Pedir cañas en vez de tercios es la forma más fácil de beber lo mismo y sumar menos.',
    f'El gin tonic ({k("gintonic")} kcal) es de lo que más suma: más que dos cañas.',
    f'La cerveza sin alcohol se queda en unas {k("cerveza-sin")} kcal la caña, casi la mitad que una normal.',
    f'Un café con leche son unas {k("cafe-leche")} kcal; con dos sobres de azúcar, {k("cafe-leche") + 2*k("azucar")}.',
  ],
  'faq': [
    ('¿Cuántas calorías tiene una caña de cerveza?', f'Una caña de bar (unos 200 ml) tiene alrededor de {k("cana")} kcal. Un tercio (330 ml) ronda las {k("tercio")} kcal.'),
    ('¿Qué engorda más, el vino o la cerveza?', f'Por ración de bar se parecen: una copa de vino tinto ronda las {k("vino-tinto")} kcal y un tercio las {k("tercio")}. Una caña ({k("cana")} kcal) suma menos que una copa.'),
    ('¿Cuántas calorías tiene un vermut?', f'Un vaso de vermut de grifo ronda las {k("vermut")} kcal, sin contar las aceitunas ni las patatas que suelen acompañarlo.'),
  ],
 },
 {
  'slug': 'desayunos-ligeros-de-bar',
  'titulo': 'Desayunos de bar de menos de 350 kcal (y los que más suman)',
  'h1': 'Desayunos de bar de menos de 350 calorías',
  'desc': 'Ideas de desayuno español de menos de 350 kcal: tostada con tomate, café con leche, tortilla francesa, yogur… y cuánto suman los churros o la bollería.',
  'intro': 'No hace falta dejar de desayunar en el bar para cuidarse. Basta con saber qué combinaciones se quedan cortas y cuáles se van al doble sin darte cuenta.',
  'tabla_titulo': 'Combinaciones de desayuno',
  'combos': [
    combo('Café con leche + tostada con tomate', ['cafe-leche','tostada-tomate']),
    combo('Café solo + tortilla francesa + pan integral', ['cafe-solo','tortilla-francesa','pan-integral']),
    combo('Cortado + yogur griego + fresas', ['cortado','yogur-griego','fresas']),
    combo('Café solo + tostada con aguacate', ['cafe-solo','tostada-aguacate']),
    combo('Café con leche + porridge', ['cafe-leche','porridge']),
    combo('Café con leche + croissant', ['cafe-leche','croissant']),
    combo('Café con leche + napolitana', ['cafe-leche','napolitana']),
    combo('Churros con chocolate', ['churros-chocolate']),
  ],
  'claves': [
    f'La tostada con tomate ({k("tostada-tomate")} kcal) es de los desayunos de bar más equilibrados que hay.',
    f'Una napolitana ({k("napolitana")} kcal) suma más que una tostada con jamón ({k("tostada-jamon")} kcal) y llena menos.',
    f'Los churros con chocolate rondan las {k("churros-chocolate")} kcal: más del doble que un café con leche y tostada.',
    'Si te cuesta llegar a la comida, el huevo o el yogur griego añaden proteína y sacian más que la bollería.',
  ],
  'faq': [
    ('¿Cuántas calorías tiene una tostada con tomate y aceite?', f'Una tostada de bar con tomate y aceite ronda las {k("tostada-tomate")} kcal. Con jamón sube a unas {k("tostada-jamon")}.'),
    ('¿Cuántas calorías tienen los churros con chocolate?', f'Una ración de churros con su taza de chocolate ronda las {k("churros-chocolate")} kcal.'),
    ('¿Un croissant engorda mucho?', f'Un croissant normal ronda las {k("croissant")} kcal, poco más que una tostada, pero sacia menos y tiene más grasa.'),
  ],
 },
 {
  'slug': 'tapas-mas-ligeras',
  'titulo': 'Las tapas más ligeras y las que más calorías tienen',
  'h1': 'Tapas: de la más ligera a la que más suma',
  'desc': 'Ranking de calorías de las tapas más pedidas en España: aceitunas, gambas a la plancha, pimientos de padrón, bravas, croquetas, ensaladilla, nachos…',
  'intro': 'Ir de tapas no tiene por qué ser un descontrol. Lo que más cambia las cuentas no es cuánto pides, sino cómo está hecho: plancha y vinagre frente a fritura y salsas.',
  'tabla_titulo': 'Tapas por ración',
  'tabla': [it(i) for i in ['aceitunas','croquetas','mejillones','gambas-plancha','sepia','boquerones-vinagre','pimientos-padron','tortilla-patatas','hummus','queso-racion','pulpo','gambas-ajillo','tabla-embutido','calamares','ensaladilla','boquerones-fritos','empanada','bravas','berenjenas-miel','patatas-fritas','nachos']],
  'claves': [
    f'Los boquerones en vinagre ({k("boquerones-vinagre")} kcal) frente a los fritos ({k("boquerones-fritos")} kcal): el mismo pescado, más del doble de calorías.',
    f'Unas bravas ({k("bravas")} kcal) suman más del doble que unos pimientos de padrón ({k("pimientos-padron")} kcal).',
    f'Cada croqueta ronda las {k("croquetas")} kcal: la ración de seis ya son {6*k("croquetas")}.',
    'Plancha, vinagre y marisco cocido son las apuestas seguras. Fritos, salsas y rebozados, para compartir.',
  ],
  'faq': [
    ('¿Cuál es la tapa con menos calorías?', f'Las aceitunas ({k("aceitunas")} kcal la ración), los mejillones ({k("mejillones")}) y las gambas a la plancha ({k("gambas-plancha")}) están entre las más ligeras.'),
    ('¿Cuántas calorías tiene una ración de bravas?', f'Una ración de patatas bravas ronda las {k("bravas")} kcal por la fritura y la salsa.'),
    ('¿Cuántas calorías tiene una croqueta?', f'Una croqueta casera mediana ronda las {k("croquetas")} kcal.'),
  ],
 },
 {
  'slug': 'calorias-roscon-turron-dulces-navidad',
  'titulo': 'Calorías del roscón de Reyes, el turrón y los dulces de Navidad',
  'h1': '¿Cuántas calorías tienen el roscón y los dulces de Navidad?',
  'desc': 'Calorías de una porción de roscón de Reyes, turrón, polvorón, mazapán y chocolate a la taza. Para disfrutarlos sabiendo lo que suman.',
  'intro': 'Las fiestas son para disfrutarlas. Saber lo que suma cada dulce no es para prohibírtelo, sino para elegir el que de verdad te apetece en vez de picar de todo sin darte cuenta.',
  'tabla_titulo': 'Dulces de Navidad y Reyes',
  'tabla': [it(i) for i in ['mazapan','turron','polvoron','chocolate-taza','roscon','churros-chocolate']],
  'combos': [
    combo('Porción de roscón + chocolate a la taza', ['roscon','chocolate-taza']),
    combo('Porción de roscón + café con leche', ['roscon','cafe-leche']),
    combo('Turrón + polvorón + mazapán', ['turron','polvoron','mazapan']),
  ],
  'claves': [
    f'Una porción de roscón ronda las {k("roscon")} kcal; con chocolate a la taza, {k("roscon")+k("chocolate-taza")}.',
    f'Un solo polvorón ({k("polvoron")} kcal) suma más que una porción de turrón ({k("turron")}).',
    f'El mazapán es el más ligero de la bandeja: unas {k("mazapan")} kcal la figurita.',
    'Mejor una porción que te guste mucho, despacio y sentado, que picar de la bandeja toda la tarde.',
  ],
  'faq': [
    ('¿Cuántas calorías tiene una porción de roscón de Reyes?', f'Una porción normal de roscón sin relleno ronda las {k("roscon")} kcal. Con nata o trufa sube bastante.'),
    ('¿Qué engorda más, el turrón o el polvorón?', f'Por unidad, un polvorón ({k("polvoron")} kcal) suma algo más que una porción de turrón ({k("turron")} kcal).'),
  ],
 },
 {
  'slug': 'menu-del-dia-ligero',
  'titulo': 'Cómo pedir un menú del día ligero sin pasar hambre',
  'h1': 'Cómo pedir un menú del día ligero',
  'desc': 'Calorías de los primeros, segundos y postres más habituales del menú del día y combinaciones ligeras frente a contundentes.',
  'intro': 'El menú del día puede ser de lo más sano o pasar de las 1.300 kcal. La diferencia casi siempre está en dos decisiones: el primero de cuchara o de pasta, y el segundo a la plancha o rebozado.',
  'tabla_titulo': 'Platos habituales del menú',
  'grupos': [
    ('Primeros', [it(i) for i in ['gazpacho','judias-verdes','crema-verduras','menestra','ensalada-mixta','lentejas-verdura','lentejas-chorizo','macarrones','paella-mixta']]),
    ('Segundos', [it(i) for i in ['merluza-plancha','sepia','lomo-plancha','pechuga-plancha','merluza-rebozada','albondigas','secreto','entrecot']]),
    ('Postres', [it(i) for i in ['yogur-natural','naranja','flan','natillas','arroz-leche','tarta-queso']]),
  ],
  'combos': [
    combo('Ligero: crema de verduras + merluza a la plancha + naranja', ['crema-verduras','merluza-plancha','naranja']),
    combo('Equilibrado: lentejas con verdura + pechuga a la plancha + yogur', ['lentejas-verdura','pechuga-plancha','yogur-natural']),
    combo('Contundente: macarrones + secreto + tarta de queso', ['macarrones','secreto','tarta-queso']),
  ],
  'claves': [
    f'Merluza a la plancha ({k("merluza-plancha")} kcal) o rebozada ({k("merluza-rebozada")} kcal): el rebozado más que duplica.',
    f'Las lentejas con verdura ({k("lentejas-verdura")}) llenan igual que con chorizo ({k("lentejas-chorizo")}) y suman casi 100 kcal menos.',
    f'Cambiar la tarta de queso ({k("tarta-queso")}) por fruta ({k("naranja")}) ahorra más que cualquier otro cambio del menú.',
    'El pan también cuenta: cada trozo son unas ' + str(k('pan-blanco')) + ' kcal.',
  ],
  'faq': [
    ('¿Cuántas calorías tiene un menú del día?', 'Depende mucho de lo que elijas: entre unas 400 kcal con opciones ligeras y más de 1.300 con primero de pasta, segundo graso y tarta.'),
    ('¿Qué segundo es el más ligero del menú?', f'El pescado a la plancha, como la merluza ({k("merluza-plancha")} kcal) o la sepia ({k("sepia")} kcal).'),
  ],
 },
]

# 20 pines: 4 por guía. tipo 'ranking' (barras) o 'versus' (dos cifras).
def r(ids, titulo, sub, orden='asc', top=None, nombres=None):
    items = [it(i) for i in ids]
    if nombres:
        for x in items:
            x['n'] = nombres.get(x['id'], x['n'])
    items.sort(key=lambda x: x['k'], reverse=(orden == 'desc'))
    return {'tipo': 'ranking', 'titulo': titulo, 'sub': sub, 'items': items[:top] if top else items}
def v(a, b, titulo, sub, na=None, nb=None):
    A = it(a, na) if isinstance(a, str) else a
    B = it(b, nb) if isinstance(b, str) else b
    return {'tipo': 'versus', 'titulo': titulo, 'sub': sub, 'a': A, 'b': B}
def cv(ca, cb, titulo, sub, la, lb):
    return {'tipo': 'versus', 'titulo': titulo, 'sub': sub,
            'a': {'n': la, 'k': ca['k'], 'po': ' + '.join(ca['partes'])},
            'b': {'n': lb, 'k': cb['k'], 'po': ' + '.join(cb['partes'])}}

G = {g['slug']: g for g in GUIAS}
desay = G['desayunos-ligeros-de-bar']['combos']
menu = G['menu-del-dia-ligero']['combos']

PINES = [
 # Bar
 dict(guia='calorias-bebidas-bar', **v('cana','tercio','¿Caña o tercio?','Lo que suma cada uno en el bar')),
 dict(guia='calorias-bebidas-bar', **r(['cana','vino-tinto','vermut','gintonic','tinto-verano','cerveza-sin','cola'],'Calorías de lo que pides en el bar','Por ración real de bar', 'asc')),
 dict(guia='calorias-bebidas-bar', **r(['cafe-solo','cortado','cafe-leche','cafe-bombon','cacao-leche','chocolate-taza'],'Tu café también cuenta','Del solo al chocolate', 'asc')),
 dict(guia='calorias-bebidas-bar', **v('gintonic','cana','Un gin tonic suma más que dos cañas','Calorías por copa y por caña')),
 # Desayunos
 dict(guia='desayunos-ligeros-de-bar', tipo='ranking', titulo='Desayunos de bar de menos de 350 kcal', sub='Combinaciones reales, sumadas', items=[{'n': c['n'], 'k': c['k'], 'po': ''} for c in desay[:5]]),
 dict(guia='desayunos-ligeros-de-bar', **cv(desay[0], desay[7], 'Tostada con tomate o churros', 'Lo que suma cada desayuno', 'Café y tostada', 'Churros')),
 dict(guia='desayunos-ligeros-de-bar', **r(['magdalena','donut','croissant','cana-crema','napolitana','palmera'],'Bollería: lo que suma cada pieza','Por unidad de pastelería', 'asc')),
 dict(guia='desayunos-ligeros-de-bar', **v('tostada-jamon','napolitana','Llena más y suma menos','Tostada con jamón frente a napolitana')),
 # Tapas
 dict(guia='tapas-mas-ligeras', **r(['aceitunas','mejillones','gambas-plancha','sepia','boquerones-vinagre','pimientos-padron'],'Las 6 tapas más ligeras','Por ración de bar', 'asc')),
 dict(guia='tapas-mas-ligeras', **r(['nachos','patatas-fritas','bravas','berenjenas-miel','empanada','ensaladilla'],'Las tapas que más suman','Para compartir, mejor', 'desc')),
 dict(guia='tapas-mas-ligeras', **v('boquerones-vinagre','boquerones-fritos','Mismo boquerón, el doble de calorías','En vinagre o fritos')),
 dict(guia='tapas-mas-ligeras', **v('pimientos-padron','bravas','Padrón o bravas','Lo que suma cada ración')),
 # Navidad / Reyes
 dict(guia='calorias-roscon-turron-dulces-navidad', **r(['roscon','chocolate-taza','polvoron','turron','mazapan'],'¿Cuánto suma cada dulce de Navidad?','Por porción o unidad', 'desc')),
 dict(guia='calorias-roscon-turron-dulces-navidad', tipo='versus', titulo='Roscón de Reyes: con chocolate o con café', sub='Lo que suma la merienda del 6 de enero', a={'n': 'Con chocolate a la taza', 'k': k('roscon')+k('chocolate-taza'), 'po': 'Porción de roscón + taza'}, b={'n': 'Con café con leche', 'k': k('roscon')+k('cafe-leche'), 'po': 'Porción de roscón + café'}),
 dict(guia='calorias-roscon-turron-dulces-navidad', **v('polvoron','mazapan','Polvorón o mazapán','El más ligero de la bandeja')),
 dict(guia='calorias-roscon-turron-dulces-navidad', **v('churros-chocolate','roscon','Churros o roscón','Lo que suma la merienda de Reyes')),
 # Menú del día
 dict(guia='menu-del-dia-ligero', **cv(menu[0], menu[2], 'Menú del día: ligero o contundente', 'Tres platos, sumados', 'Ligero', 'Contundente')),
 dict(guia='menu-del-dia-ligero', **v('merluza-plancha','merluza-rebozada','Plancha o rebozado','La misma merluza')),
 dict(guia='menu-del-dia-ligero', **r(['gazpacho','judias-verdes','crema-verduras','ensalada-mixta','lentejas-verdura','lentejas-chorizo','macarrones','paella-mixta'],'Primeros del menú, de menos a más','Por plato', 'asc')),
 dict(guia='menu-del-dia-ligero', **r(['yogur-natural','naranja','flan','natillas','arroz-leche','tarta-queso'],'Postres del menú del día','De menos a más calorías', 'asc')),
]
assert len(PINES) == 20

DATOS = [
 'Pedir cañas en vez de tercios: lo mismo de bar, bastante menos.',
 'Las bebidas no llenan, pero suman como un plato.',
 'Dos sobres de azúcar añaden unas 64 kcal a cualquier café.',
 'Si es para alargar la tarde, mejor cañas que copas.',
 'Todos por debajo de 350 kcal y pedibles en cualquier bar.',
 'El mismo bar, más del doble de calorías.',
 'La palmera de chocolate suma tres veces lo que una magdalena.',
 'Más proteína, menos azúcar y te aguanta hasta la comida.',
 'Plancha, vinagre y marisco: las apuestas seguras.',
 'Fritura y salsas: estas, mejor para compartir.',
 'La fritura más que duplica las calorías del pescado.',
 'Las dos son de bar de toda la vida; una suma el doble.',
 'Mejor una porción que te guste, despacio, que picar de todo.',
 'El chocolate a la taza suma casi tanto como el propio roscón.',
 'Si te apetece un dulce, el mazapán es el más ligero.',
 'Disfruta del 6 de enero sabiendo lo que suma cada opción.',
 'Mismo restaurante: el contundente suma más del triple.',
 'El rebozado más que duplica las calorías de la merluza.',
 'Cuchara y verdura llenan igual y suman mucho menos que la pasta.',
 'La fruta o el yogur ahorran más que cualquier otro cambio.',
]
for p, d in zip(PINES, DATOS): p['dato'] = d
