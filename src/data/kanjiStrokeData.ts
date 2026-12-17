import { StrokeStep } from '../types';

export const KANJI_STROKE_DATA: Record<string, StrokeStep[]> = {
  // 日 (4 strokes) - Сонце, день
  '日': [
    {
      step: 1,
      path: 'M 28 22 L 28 78',
      directionUk: '1. Ліва вертикальна риска зверху вниз',
      directionEn: '1. Left vertical stroke from top to bottom',
      startPoint: [28, 22],
    },
    {
      step: 2,
      path: 'M 28 22 L 72 22 L 72 78',
      directionUk: '2. Верхня горизонтальна з плавним кутом і вертикаль праворуч',
      directionEn: '2. Top horizontal across and right vertical down',
      startPoint: [28, 22],
    },
    {
      step: 3,
      path: 'M 28 50 L 72 50',
      directionUk: '3. Середня горизонтальна риска зліва направо',
      directionEn: '3. Middle horizontal stroke from left to right',
      startPoint: [28, 50],
    },
    {
      step: 4,
      path: 'M 28 78 L 72 78',
      directionUk: '4. Нижня замикаюча горизонтальна риска (замикає контур)',
      directionEn: '4. Bottom closing horizontal stroke (seals the box)',
      startPoint: [28, 78],
    },
  ],

  // 月 (4 strokes) - Місяць
  '月': [
    {
      step: 1,
      path: 'M 32 18 L 26 82',
      directionUk: '1. Ліва вертикаль із м\'яким вигином ліворуч',
      directionEn: '1. Left vertical stroke curving gently downward',
      startPoint: [32, 18],
    },
    {
      step: 2,
      path: 'M 32 18 L 72 18 L 72 74 Q 72 82 62 80',
      directionUk: '2. Верхня горизонталь праворуч і вертикаль униз із гачком',
      directionEn: '2. Horizontal right, vertical down with a bottom hook',
      startPoint: [32, 18],
    },
    {
      step: 3,
      path: 'M 30 40 L 72 40',
      directionUk: '3. Верхня внутрішня горизонтальна риска',
      directionEn: '3. Upper internal horizontal bar',
      startPoint: [30, 40],
    },
    {
      step: 4,
      path: 'M 28 60 L 72 60',
      directionUk: '4. Нижня внутрішня горизонтальна риска',
      directionEn: '4. Lower internal horizontal bar',
      startPoint: [28, 60],
    },
  ],

  // 火 (4 strokes) - Вогонь
  '火': [
    {
      step: 1,
      path: 'M 28 38 Q 20 48 24 58',
      directionUk: '1. Ліва іскра: коротка спадна крапля зверху вниз',
      directionEn: '1. Left spark dot: short downward sweep',
      startPoint: [28, 38],
    },
    {
      step: 2,
      path: 'M 72 36 Q 80 46 76 56',
      directionUk: '2. Права іскра: риска у відповідь справа наліво',
      directionEn: '2. Right spark: short responsive dot',
      startPoint: [72, 36],
    },
    {
      step: 3,
      path: 'M 50 16 Q 48 48 24 82',
      directionUk: '3. Центральна спадна дуга ліворуч',
      directionEn: '3. Long central downward sweep curving to the left',
      startPoint: [50, 16],
    },
    {
      step: 4,
      path: 'M 46 44 Q 62 64 80 82',
      directionUk: '4. Права широка розмашиста риска',
      directionEn: '4. Right sweeping diagonal stroke down to the right',
      startPoint: [46, 44],
    },
  ],

  // 水 (4 strokes) - Вода
  '水': [
    {
      step: 1,
      path: 'M 50 16 L 50 74 Q 50 82 42 78',
      directionUk: '1. Центральний стовбур зверху вниз із гачком вліво',
      directionEn: '1. Central vertical spine with a hook at the bottom',
      startPoint: [50, 16],
    },
    {
      step: 2,
      path: 'M 22 36 L 40 36 L 22 64',
      directionUk: '2. Ліва складена риска: горизонталь і діагональ ліворуч',
      directionEn: '2. Left angled stroke: horizontal right then sweep down-left',
      startPoint: [22, 36],
    },
    {
      step: 3,
      path: 'M 76 28 L 54 48',
      directionUk: '3. Права верхня спадна риска до центру',
      directionEn: '3. Upper-right short stroke falling toward center',
      startPoint: [76, 28],
    },
    {
      step: 4,
      path: 'M 54 48 Q 66 66 84 82',
      directionUk: '4. Права нижня розмашиста хвиля',
      directionEn: '4. Lower-right flowing sweep downward',
      startPoint: [54, 48],
    },
  ],

  // 木 (4 strokes) - Дерево
  '木': [
    {
      step: 1,
      path: 'M 18 38 L 82 38',
      directionUk: '1. Горизонтальна гілка зліва направо',
      directionEn: '1. Horizontal branch from left to right',
      startPoint: [18, 38],
    },
    {
      step: 2,
      path: 'M 50 16 L 50 84',
      directionUk: '2. Центральний прямий стовбур зверху вниз',
      directionEn: '2. Central vertical trunk straight down',
      startPoint: [50, 16],
    },
    {
      step: 3,
      path: 'M 50 38 Q 38 58 20 80',
      directionUk: '3. Лівий розлогий корінь: плавно вниз і вліво',
      directionEn: '3. Left spreading root: sweeping diagonally down-left',
      startPoint: [50, 38],
    },
    {
      step: 4,
      path: 'M 50 38 Q 62 58 80 80',
      directionUk: '4. Правий розлогий корінь: розмах униз і вправо',
      directionEn: '4. Right spreading root: sweeping diagonally down-right',
      startPoint: [50, 38],
    },
  ],

  // 金 (8 strokes) - Золото, метал
  '金': [
    {
      step: 1,
      path: 'M 50 14 Q 38 28 22 42',
      directionUk: '1. Лівий схил захисного даху',
      directionEn: '1. Left sloping roof stroke',
      startPoint: [50, 14],
    },
    {
      step: 2,
      path: 'M 50 14 Q 62 28 78 42',
      directionUk: '2. Правий схил захисного даху',
      directionEn: '2. Right sloping roof stroke',
      startPoint: [50, 14],
    },
    {
      step: 3,
      path: 'M 36 44 L 64 44',
      directionUk: '3. Верхня коротка горизонталь під дахом',
      directionEn: '3. Upper short horizontal line under roof',
      startPoint: [36, 44],
    },
    {
      step: 4,
      path: 'M 26 56 L 74 56',
      directionUk: '4. Середня довша горизонталь',
      directionEn: '4. Middle longer horizontal line',
      startPoint: [26, 56],
    },
    {
      step: 5,
      path: 'M 50 44 L 50 82',
      directionUk: '5. Центральна вертикальна вісь',
      directionEn: '5. Central vertical post',
      startPoint: [50, 44],
    },
    {
      step: 6,
      path: 'M 38 66 L 30 74',
      directionUk: '6. Ліва крапля золотого самородка',
      directionEn: '6. Left interior gold nugget drop',
      startPoint: [38, 66],
    },
    {
      step: 7,
      path: 'M 62 66 L 70 74',
      directionUk: '7. Права крапля золотого самородка',
      directionEn: '7. Right interior gold nugget drop',
      startPoint: [62, 66],
    },
    {
      step: 8,
      path: 'M 16 84 L 84 84',
      directionUk: '8. Нижня довга опорна горизонталь землі',
      directionEn: '8. Bottom wide foundation horizontal line',
      startPoint: [16, 84],
    },
  ],

  // 土 (3 strokes) - Земля, ґрунт
  '土': [
    {
      step: 1,
      path: 'M 28 38 L 72 38',
      directionUk: '1. Верхня коротка горизонталь паростка',
      directionEn: '1. Upper short horizontal bar',
      startPoint: [28, 38],
    },
    {
      step: 2,
      path: 'M 50 18 L 50 80',
      directionUk: '2. Центральна вертикаль зверху вниз',
      directionEn: '2. Central vertical stem down',
      startPoint: [50, 18],
    },
    {
      step: 3,
      path: 'M 16 80 L 84 80',
      directionUk: '3. Нижня широка горизонталь основи (найдовша)',
      directionEn: '3. Bottom long baseline horizontal (widest)',
      startPoint: [16, 80],
    },
  ],

  // 人 (2 strokes) - Людина
  '人': [
    {
      step: 1,
      path: 'M 50 18 Q 44 48 22 82',
      directionUk: '1. Ліва довга спадна нога (розмашиста дуга)',
      directionEn: '1. Left long sweeping stroke downwards',
      startPoint: [50, 18],
    },
    {
      step: 2,
      path: 'M 42 46 Q 60 64 78 82',
      directionUk: '2. Права опорна риска, що спирається на першу',
      directionEn: '2. Right supporting stroke meeting the first line',
      startPoint: [42, 46],
    },
  ],

  // 山 (3 strokes) - Гора
  '山': [
    {
      step: 1,
      path: 'M 50 16 L 50 80',
      directionUk: '1. Центральний найвищий пік гори (вертикаль)',
      directionEn: '1. Center highest mountain peak (vertical)',
      startPoint: [50, 16],
    },
    {
      step: 2,
      path: 'M 24 42 L 24 80 L 76 80',
      directionUk: '2. Лівий пік униз і поворот праворуч по основі',
      directionEn: '2. Left peak down, turning right along the base',
      startPoint: [24, 42],
    },
    {
      step: 3,
      path: 'M 76 42 L 76 80',
      directionUk: '3. Правий пік гори прямо вниз до основи',
      directionEn: '3. Right mountain peak down to meet the base',
      startPoint: [76, 42],
    },
  ],

  // 川 (3 strokes) - Річка
  '川': [
    {
      step: 1,
      path: 'M 26 22 L 26 66 Q 26 78 20 82',
      directionUk: '1. Лівий берег річки з легким вигином ліворуч',
      directionEn: '1. Left riverbank curving slightly to the left',
      startPoint: [26, 22],
    },
    {
      step: 2,
      path: 'M 50 28 L 50 72',
      directionUk: '2. Коротка середня течія зверху вниз',
      directionEn: '2. Short middle river current vertical',
      startPoint: [50, 28],
    },
    {
      step: 3,
      path: 'M 74 18 L 74 82',
      directionUk: '3. Правий найдовший берег річки прямо вниз',
      directionEn: '3. Right longest riverbank straight down',
      startPoint: [74, 18],
    },
  ],

  // 学 (8 strokes) - Навчання, наука
  '学': [
    {
      step: 1,
      path: 'M 32 18 L 36 26',
      directionUk: '1. Ліва крапка знань угорі',
      directionEn: '1. Upper left dot',
      startPoint: [32, 18],
    },
    {
      step: 2,
      path: 'M 50 16 L 50 25',
      directionUk: '2. Середня крапка знань',
      directionEn: '2. Upper center dot',
      startPoint: [50, 16],
    },
    {
      step: 3,
      path: 'M 68 18 L 64 26',
      directionUk: '3. Права спадна крапка знань',
      directionEn: '3. Upper right inward dot',
      startPoint: [68, 18],
    },
    {
      step: 4,
      path: 'M 24 36 L 24 44',
      directionUk: '4. Лівий край даху школи',
      directionEn: '4. Left edge of roof canopy',
      startPoint: [24, 36],
    },
    {
      step: 5,
      path: 'M 24 36 L 76 36 L 74 44',
      directionUk: '5. Горизонталь даху зі зламом униз праворуч',
      directionEn: '5. Roof canopy horizontal with right corner down',
      startPoint: [24, 36],
    },
    {
      step: 6,
      path: 'M 36 54 L 64 54 L 46 68',
      directionUk: '6. Голова дитини (子): горизонталь і діагональ ліворуч',
      directionEn: '6. Child radical top: horizontal across and diagonal down-left',
      startPoint: [36, 54],
    },
    {
      step: 7,
      path: 'M 46 68 L 48 76 Q 50 86 40 84',
      directionUk: '7. Вигнутий стовбур дитини з гачком вгору',
      directionEn: '7. Curved vertical spine with upward hook',
      startPoint: [46, 68],
    },
    {
      step: 8,
      path: 'M 20 70 L 80 70',
      directionUk: '8. Довга горизонтальна риска через центр дитини',
      directionEn: '8. Long horizontal crossbar finishing the child',
      startPoint: [20, 70],
    },
  ],

  // 生 (5 strokes) - Життя, народження
  '生': [
    {
      step: 1,
      path: 'M 36 20 L 26 34',
      directionUk: '1. Верхній діагональний спадний розчерк',
      directionEn: '1. Top-left downward diagonal flick',
      startPoint: [36, 20],
    },
    {
      step: 2,
      path: 'M 32 32 L 72 32',
      directionUk: '2. Верхня горизонтальна риска',
      directionEn: '2. Upper horizontal bar',
      startPoint: [32, 32],
    },
    {
      step: 3,
      path: 'M 50 32 L 50 82',
      directionUk: '3. Центральний паросток зверху вниз',
      directionEn: '3. Central stem down to the base',
      startPoint: [50, 32],
    },
    {
      step: 4,
      path: 'M 30 56 L 70 56',
      directionUk: '4. Середня горизонтальна гілочка',
      directionEn: '4. Middle horizontal branch',
      startPoint: [30, 56],
    },
    {
      step: 5,
      path: 'M 16 82 L 84 82',
      directionUk: '5. Нижня широка горизонтальна основа ґрунту',
      directionEn: '5. Bottom wide base horizontal line',
      startPoint: [16, 82],
    },
  ],

  // 先 (6 strokes) - Попереду, раніше
  '先': [
    {
      step: 1,
      path: 'M 38 18 L 28 30',
      directionUk: '1. Верхній спадний розчерк зліва',
      directionEn: '1. Top downward diagonal flick',
      startPoint: [38, 18],
    },
    {
      step: 2,
      path: 'M 28 32 L 72 32',
      directionUk: '2. Верхня коротка горизонталь',
      directionEn: '2. Upper short horizontal bar',
      startPoint: [28, 32],
    },
    {
      step: 3,
      path: 'M 50 20 L 50 50',
      directionUk: '3. Коротка центральна вертикаль',
      directionEn: '3. Short vertical intersecting bar',
      startPoint: [50, 20],
    },
    {
      step: 4,
      path: 'M 16 50 L 84 50',
      directionUk: '4. Довга горизонтальна розділювальна лінія',
      directionEn: '4. Long horizontal divider line',
      startPoint: [16, 50],
    },
    {
      step: 5,
      path: 'M 42 52 Q 36 68 22 82',
      directionUk: '5. Ліва нога людини, що крокує вперед',
      directionEn: '5. Left stepping leg curving down',
      startPoint: [42, 52],
    },
    {
      step: 6,
      path: 'M 56 52 L 56 74 Q 56 84 68 84 L 76 84 Q 82 84 82 76',
      directionUk: '6. Права нога з граційним загином і гачком угору',
      directionEn: '6. Right leg stepping forward with an upward hook',
      startPoint: [56, 52],
    },
  ],

  // 食 (9 strokes) - Їсти, їжа
  '食': [
    {
      step: 1,
      path: 'M 50 14 Q 38 28 20 40',
      directionUk: '1. Лівий схил даху над їжею',
      directionEn: '1. Left roof slope',
      startPoint: [50, 14],
    },
    {
      step: 2,
      path: 'M 50 14 Q 62 28 80 40',
      directionUk: '2. Правий схил даху над їжею',
      directionEn: '2. Right roof slope',
      startPoint: [50, 14],
    },
    {
      step: 3,
      path: 'M 46 32 L 54 36',
      directionUk: '3. Маленька крапка всередині під дахом',
      directionEn: '3. Small dot under the roof',
      startPoint: [46, 32],
    },
    {
      step: 4,
      path: 'M 32 46 L 68 46',
      directionUk: '4. Верхня лінія чаші для рису',
      directionEn: '4. Top line of the rice bowl',
      startPoint: [32, 46],
    },
    {
      step: 5,
      path: 'M 32 46 L 32 68',
      directionUk: '5. Ліва стінка чаші',
      directionEn: '5. Left wall of bowl',
      startPoint: [32, 46],
    },
    {
      step: 6,
      path: 'M 32 58 L 68 58',
      directionUk: '6. Середня лінія чаші',
      directionEn: '6. Middle horizontal line',
      startPoint: [32, 58],
    },
    {
      step: 7,
      path: 'M 68 46 L 68 68',
      directionUk: '7. Права стінка чаші',
      directionEn: '7. Right wall of bowl',
      startPoint: [68, 46],
    },
    {
      step: 8,
      path: 'M 42 70 Q 32 80 20 86',
      directionUk: '8. Ліва ніжка підставки чаші',
      directionEn: '8. Left stand leg',
      startPoint: [42, 70],
    },
    {
      step: 9,
      path: 'M 48 70 Q 60 76 80 86',
      directionUk: '9. Права стійка ніжка підставки',
      directionEn: '9. Right stand leg sweeping down-right',
      startPoint: [48, 70],
    },
  ],

  // 車 (7 strokes) - Автомобіль, віз, колесо
  '車': [
    {
      step: 1,
      path: 'M 30 24 L 70 24',
      directionUk: '1. Верхня горизонтальна планка воза',
      directionEn: '1. Top horizontal bar of the cart',
      startPoint: [30, 24],
    },
    {
      step: 2,
      path: 'M 28 38 L 28 62',
      directionUk: '2. Ліва сторона кабіни колісниці',
      directionEn: '2. Left side of the carriage box',
      startPoint: [28, 38],
    },
    {
      step: 3,
      path: 'M 28 38 L 72 38 L 72 62',
      directionUk: '3. Верхня та права сторона кабіни',
      directionEn: '3. Top and right side of carriage box',
      startPoint: [28, 38],
    },
    {
      step: 4,
      path: 'M 28 50 L 72 50',
      directionUk: '4. Середня перетинка всередині кабіни',
      directionEn: '4. Middle interior crossbar',
      startPoint: [28, 50],
    },
    {
      step: 5,
      path: 'M 28 62 L 72 62',
      directionUk: '5. Замикаюча горизонтальна риска кабіни',
      directionEn: '5. Bottom closing stroke of the carriage box',
      startPoint: [28, 62],
    },
    {
      step: 6,
      path: 'M 14 74 L 86 74',
      directionUk: '6. Широка вісь коліс (довга горизонталь)',
      directionEn: '6. Broad axle bar (long horizontal base)',
      startPoint: [14, 74],
    },
    {
      step: 7,
      path: 'M 50 14 L 50 88',
      directionUk: '7. Довга центральна вісь зверху вниз через увесь ієрогліф!',
      directionEn: '7. Long piercing center axis drawn last through everything!',
      startPoint: [50, 14],
    },
  ],

  // 旅 (10 strokes) - Подорож
  '旅': [
    {
      step: 1,
      path: 'M 32 16 L 32 24',
      directionUk: '1. Верхня крапка прапора напрямку (方)',
      directionEn: '1. Top dot of direction banner',
      startPoint: [32, 16],
    },
    {
      step: 2,
      path: 'M 18 30 L 46 30',
      directionUk: '2. Горизонтальне древко прапора',
      directionEn: '2. Horizontal bar of banner',
      startPoint: [18, 30],
    },
    {
      step: 3,
      path: 'M 34 32 Q 28 48 16 62',
      directionUk: '3. Ліва спадна дуга прапора',
      directionEn: '3. Left falling curve',
      startPoint: [34, 32],
    },
    {
      step: 4,
      path: 'M 30 44 L 34 44 L 34 78 Q 34 84 28 80',
      directionUk: '4. Стовпчик прапора з гачком ліворуч',
      directionEn: '4. Post with bottom hook',
      startPoint: [30, 44],
    },
    {
      step: 5,
      path: 'M 60 20 L 52 30',
      directionUk: '5. Верхній спадний розчерк подорожніх',
      directionEn: '5. Top right falling stroke',
      startPoint: [60, 20],
    },
    {
      step: 6,
      path: 'M 50 32 L 82 32',
      directionUk: '6. Горизонталь над подорожніми',
      directionEn: '6. Horizontal line over travelers',
      startPoint: [50, 32],
    },
    {
      step: 7,
      path: 'M 66 34 Q 56 50 48 64',
      directionUk: '7. Ліва спадна лінія першого мандрівника',
      directionEn: '7. Left descending diagonal of traveler',
      startPoint: [66, 34],
    },
    {
      step: 8,
      path: 'M 66 42 Q 76 54 84 66',
      directionUk: '8. Права спадна лінія',
      directionEn: '8. Right descending diagonal',
      startPoint: [66, 42],
    },
    {
      step: 9,
      path: 'M 58 66 Q 50 76 38 82',
      directionUk: '9. Ліва нога в дорозі',
      directionEn: '9. Left traveling leg sweep',
      startPoint: [58, 66],
    },
    {
      step: 10,
      path: 'M 60 64 Q 72 74 84 82',
      directionUk: '10. Права нога, що завершує шлях',
      directionEn: '10. Right traveling leg completing the journey',
      startPoint: [60, 64],
    },
  ],
};
