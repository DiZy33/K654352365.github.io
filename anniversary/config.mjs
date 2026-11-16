// ВСЕ ТЕКСТЫ И ЛИЧНЫЕ ДАННЫЕ МЕНЯТЬ ЗДЕСЬ. Правильный вариант — индекс с нуля.
// Это статический подарок: вопрос на входе — часть сюжета, не серверная защита.
export const ANNIVERSARY_CONFIG = {
  date:'25.11.2026',
  welcome: {
    title:'Полтора года — и целый мир впереди',
    text:'Маленькое путешествие, которое я придумал для тебя. Здесь не нужно спешить. Просто иди вперёд, открывай прекрасное и иногда оглядывайся на нас.',
    question:'Сколько месяцев мы уже вместе?',
    answers:['18','18 месяцев','восемнадцать','восемнадцать месяцев'],
    hint:'Полтора года. А если посчитать в месяцах?',
    wrong:'Попробуй ещё раз. Подсказка совсем рядом ♡'
  },
  questions:[
    {id:'pisa',image:'assets/anniversary/art/pisa.jpg',label:'Первая встреча с искусством',
      credit:{name:'Фото: NotFromUtrecht',url:'https://commons.wikimedia.org/wiki/File:Leaning_Tower_of_Pisa_(April_2012).jpg',license:'CC BY-SA 3.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/3.0/'},
      question:'Кому традиционно приписывают первоначальный проект Пизанской башни?',
      answers:['Филиппо Брунеллески','Бонанно Пизано','Арнольфо ди Камбио'],correct:1,
      hint:'Пизанский мастер XII века, известный также своими бронзовыми дверями.',
      explanation:'Бонанно Пизано — традиционная атрибуция первоначального проекта. Строительство башни началось в 1173 году и продолжалось при разных мастерах; вопрос авторства долго оставался предметом споров.',
      model:null},
    {id:'guidoriccio',image:'assets/anniversary/art/guidoriccio.webp',label:'История в красках',
      question:'Как называется эта фреска?',
      answers:['Кондотьер Гвидориччо да Фольяно','Конный портрет Джона Хоквуда','Доброе правление и его плоды'],correct:0,
      hint:'В названии — имя сиенского военачальника. Его конь и плащ словно продолжают друг друга.',
      explanation:'«Гвидориччо да Фольяно при осаде Монтемасси» находится в Палаццо Пубблико в Сиене. Музей относит фреску к Симоне Мартини и датирует 1330 годом.',model:null},
    {id:'rossetti',image:'assets/anniversary/art/annunciation.webp',label:'Тишина перед чудом',
      question:'Выбери автора, название и век этой картины.',
      answers:['Сандро Боттичелли — «Благовещение» — XV век','Данте Габриэль Россетти — «Благовещение» — XIX век','Джон Эверетт Милле — «Благовещение» — XIX век'],correct:1,
      hint:'Автор — один из основателей Братства прерафаэлитов. Картина написана в 1849–1850 годах.',
      explanation:'Данте Габриэль Россетти, «Благовещение» (Ecce Ancilla Domini!), 1849–1850, XIX век. Белые одежды и пространство подчёркивают хрупкость и тишину момента.',model:null},
    {id:'florence',image:'assets/anniversary/art/florence.jpg',label:'Время, ставшее камнем',
      credit:{name:'Фото: Yair Haklai',url:'https://commons.wikimedia.org/wiki/File:Exterior_of_Santa_Maria_del_Fiore-_Florence.jpg',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/'},
      question:'В каком веке началось строительство Санта-Мария-дель-Фьоре по проекту Арнольфо ди Камбио?',
      answers:['XII век','XV век','XIII век'],correct:2,
      hint:'Первый камень заложили в 1296 году. Вопрос именно о начале собора, а не о строительстве купола.',
      explanation:'1296 год — XIII век. Купол появился значительно позже и связан с Филиппо Брунеллески, поэтому начало строительства собора и создание купола — разные даты.',model:null},
    {id:'masaccio',image:'assets/anniversary/art/pisa-polyptych.webp',label:'Последний ключ',
      question:'Кто создал Пизанский полиптих в 1426 году?',
      answers:['Мазаччо','Джотто','Фра Анджелико'],correct:0,
      hint:'Мастер раннего Возрождения, чьи фрески находятся в капелле Бранкаччи.',
      explanation:'Мазаччо написал полиптих для церкви Санта-Мария-дель-Кармине в Пизе в 1426 году. Его сохранившиеся части сегодня находятся в разных музеях.',model:null}
  ],
  memories:[
    {id:'mirror',image:'assets/anniversary/memories/together-mirror.webp',title:'Мы, без лишних слов',text:'Некоторые мгновения хочется сохранить поближе к сердцу. Это — одно из них.'},
    {id:'cafe',image:'assets/anniversary/memories/together-cafe.webp',title:'Самое любимое место',text:'Иногда оно не на карте. Иногда оно просто рядом с тобой.'},
    {id:'stairs',image:'assets/anniversary/memories/portrait-stairs.webp',title:'Моя муза',text:'Ты умеешь делать обычный день особенным — даже не замечая этого.'}
  ],
  gifts:[
    {id:'hairpins',image:'assets/anniversary/gifts/hairpins.webp',title:'Маленькая деталь для тебя',description:'Акриловые U-образные заколки'},
    {id:'comb',image:'assets/anniversary/gifts/comb.webp',title:'Немного заботы',description:'Расчёска-гребень из сандалового дерева'},
    {id:'handmade',image:'assets/anniversary/gifts/handmade-letter.webp',title:'То, что сделано сердцем',description:'Для тебя, своими руками'}
  ],
  finale:{title:'Три маленьких сокровища',text:'В каждом — немного моей заботы',lastAction:'До сокровищ осталось одно маленькое действие.',secret:'три поцелуя',invitation:'Что нас ждёт дальше'},
  tickets:[
    {id:'studio',date:'29 ноября 2026 · воскресенье',time:'11:00',title:'Интроверт',
      text:'Только мы, камера и настоящие эмоции. Будем дурачиться, обниматься и сохранять этот день — такими, какие мы есть.',
      place:'Москва, Большая Новодмитровская ул., 23, офис 18, 2 этаж',icon:'camera',url:'https://introvertphotostudio.ru/'},
    {id:'restaurant',date:'29 ноября',time:'13:00',title:'The Бык',
      text:'После фотографий — вкусный обед вдвоём. Без спешки, с разговорами обо всём и с тобой напротив.',
      place:'Москва, Шереметьевская ул., 6, корпус 1',icon:'dinner',url:'https://sherem.thebull.ru/'},
    {id:'walk',date:'29 ноября',time:'После обеда',title:'Прогулка без спешки',
      text:'Возьмём что-нибудь горячее, спрячем руки от холода и просто побудем вместе. По дороге — ещё одно фото на память. А если погода решит иначе, найдём тёплое место у окна.',
      place:'Куда поведёт нас настроение',icon:'heart',url:null}
  ],
  scratchThreshold:0.68,
  scene:{background:'assets/anniversary/scene/gallery.webp',idle:'assets/anniversary/scene/hero-idle.webp',walk:'assets/anniversary/scene/hero-walk.webp',walkCycle:'assets/anniversary/scene/hero-walk-cycle.webp',jump:'assets/anniversary/scene/hero-jump.webp',welcome:'assets/anniversary/scene/hero-welcome.webp',seated:'assets/anniversary/scene/hero-seated.webp',chest:'assets/anniversary/scene/chest.webp',closedChest:'assets/anniversary/scene/chest-closed.webp'},
  audio:{music:'assets/anniversary/audio/gallery.wav'}
};
