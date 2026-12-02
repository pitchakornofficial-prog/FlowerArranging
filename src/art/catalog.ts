import type {
  BotanicalRole,
  BouquetItem,
  FlowerSpeciesId,
  NoteStockId,
  StickerId,
  TieStyleId,
  WashiPatternId,
  WrapMaterialId,
  WrapStyle,
} from '../types/bouquet';

export interface FlowerColorVariant {
  id: string;
  nameTh: string;
  primary: string;
  secondary: string;
  accent: string;
  stem?: string;
}

export interface FlowerSpec {
  id: FlowerSpeciesId;
  nameTh: string;
  nameEn: string;
  role: BotanicalRole;
  defaultScale: number;
  baseHeight: number;
  variants: FlowerColorVariant[];
}

export const FLOWERS: FlowerSpec[] = [
  {
    id: 'rose',
    nameTh: 'กุหลาบ',
    nameEn: 'Rose',
    role: 'focal',
    defaultScale: 1.0,
    baseHeight: 190,
    variants: [
      {
        id: 'dusty_rose',
        nameTh: 'ชมพูกลีบกุหลาบ',
        primary: '#E08F8D',
        secondary: '#C46C6B',
        accent: '#F5C9C6',
      },
      {
        id: 'terracotta',
        nameTh: 'แดงดินเผา',
        primary: '#C9665B',
        secondary: '#9F463D',
        accent: '#E8A59B',
      },
      {
        id: 'butter_cream',
        nameTh: 'ครีมเนย',
        primary: '#F3DFB8',
        secondary: '#DEC18E',
        accent: '#FFF4DC',
      },
      {
        id: 'blush_ivory',
        nameTh: 'ชมพูงาช้าง',
        primary: '#F2C6C2',
        secondary: '#D9A29E',
        accent: '#FCE8E5',
      },
    ],
  },
  {
    id: 'tulip',
    nameTh: 'ทิวลิป',
    nameEn: 'Tulip',
    role: 'secondary',
    defaultScale: 0.94,
    baseHeight: 200,
    variants: [
      {
        id: 'coral_peach',
        nameTh: 'พีชละมุน',
        primary: '#EA8D73',
        secondary: '#CC6B52',
        accent: '#F7BFA9',
      },
      {
        id: 'butter_yellow',
        nameTh: 'เหลืองเนย',
        primary: '#F0CF7B',
        secondary: '#D4AC4F',
        accent: '#FAE5A7',
      },
      {
        id: 'rose_pink',
        nameTh: 'ชมพูหวาน',
        primary: '#E89EB0',
        secondary: '#C9788D',
        accent: '#F7C9D4',
      },
      {
        id: 'plum_berry',
        nameTh: 'ม่วงพลัม',
        primary: '#B583A7',
        secondary: '#8E5E81',
        accent: '#D5B0CA',
      },
    ],
  },
  {
    id: 'sunflower',
    nameTh: 'ทานตะวัน',
    nameEn: 'Sunflower',
    role: 'focal',
    defaultScale: 1.08,
    baseHeight: 205,
    variants: [
      {
        id: 'warm_ochre',
        nameTh: 'เหลืองทานตะวัน',
        primary: '#EAB543',
        secondary: '#D19328',
        accent: '#63432D',
      },
      {
        id: 'honey_gold',
        nameTh: 'ทองน้ำผึ้ง',
        primary: '#F2CA5E',
        secondary: '#D4A537',
        accent: '#714D34',
      },
      {
        id: 'autumn_amber',
        nameTh: 'ส้มอำพัน',
        primary: '#DF8B49',
        secondary: '#B8652B',
        accent: '#593A27',
      },
    ],
  },
  {
    id: 'daisy',
    nameTh: 'เดซี่',
    nameEn: 'Daisy',
    role: 'secondary',
    defaultScale: 0.88,
    baseHeight: 190,
    variants: [
      {
        id: 'ivory_white',
        nameTh: 'ขาวนวล',
        primary: '#F8F4EA',
        secondary: '#E5DDD0',
        accent: '#E7B44A',
      },
      {
        id: 'pastel_pink',
        nameTh: 'ชมพูอ่อน',
        primary: '#F4CFD4',
        secondary: '#DFB0B8',
        accent: '#E5B24C',
      },
      {
        id: 'soft_butter',
        nameTh: 'เหลืองอ่อน',
        primary: '#F6E6A9',
        secondary: '#DEC97F',
        accent: '#C98349',
      },
    ],
  },
  {
    id: 'lavender',
    nameTh: 'ลาเวนเดอร์',
    nameEn: 'Lavender',
    role: 'secondary',
    defaultScale: 0.95,
    baseHeight: 235,
    variants: [
      {
        id: 'classic_lilac',
        nameTh: 'ม่วงลาเวนเดอร์',
        primary: '#A894C9',
        secondary: '#8670AB',
        accent: '#CBBCE3',
      },
      {
        id: 'dusty_violet',
        nameTh: 'ม่วงหม่น',
        primary: '#9784B2',
        secondary: '#756291',
        accent: '#BEB0D4',
      },
      {
        id: 'sky_periwinkle',
        nameTh: 'ฟ้าครามม่วง',
        primary: '#96ACD4',
        secondary: '#7289B5',
        accent: '#BDCCE8',
      },
    ],
  },
  {
    id: 'babys_breath',
    nameTh: 'ยิปโซ',
    nameEn: "Baby's Breath",
    role: 'secondary',
    defaultScale: 0.95,
    baseHeight: 220,
    variants: [
      {
        id: 'paper_white',
        nameTh: 'ขาวกระดาษสา',
        primary: '#FAF7F0',
        secondary: '#E3DACB',
        accent: '#E6CA82',
      },
      {
        id: 'blush_mist',
        nameTh: 'ชมพูระเรื่อ',
        primary: '#F7DFDF',
        secondary: '#DFBEBE',
        accent: '#E8C587',
      },
      {
        id: 'butter_mist',
        nameTh: 'ครีมอ่อน',
        primary: '#F8EED2',
        secondary: '#E2D2AA',
        accent: '#D8B167',
      },
    ],
  },
  {
    id: 'hydrangea',
    nameTh: 'ไฮเดรนเยีย',
    nameEn: 'Hydrangea',
    role: 'focal',
    defaultScale: 1.05,
    baseHeight: 185,
    variants: [
      {
        id: 'periwinkle',
        nameTh: 'ฟ้าครามอ่อน',
        primary: '#9BB7D9',
        secondary: '#7C9AC0',
        accent: '#E8F0F8',
      },
      {
        id: 'soft_lilac',
        nameTh: 'ม่วงไลแลค',
        primary: '#C4AFD9',
        secondary: '#A38BBF',
        accent: '#F0E6F7',
      },
      {
        id: 'pastel_mint',
        nameTh: 'เขียวมินต์อ่อน',
        primary: '#AED0BE',
        secondary: '#8AB29E',
        accent: '#EBF5EE',
      },
      {
        id: 'blush_pink',
        nameTh: 'ชมพูละมุน',
        primary: '#EBBAC4',
        secondary: '#CE95A2',
        accent: '#FAF0F2',
      },
    ],
  },
  {
    id: 'lily',
    nameTh: 'ลิลลี่',
    nameEn: 'Lily',
    role: 'focal',
    defaultScale: 1.02,
    baseHeight: 210,
    variants: [
      {
        id: 'warm_white',
        nameTh: 'ขาวครีม',
        primary: '#FAF5EB',
        secondary: '#E3D7C4',
        accent: '#D98E4E',
      },
      {
        id: 'soft_coral',
        nameTh: 'ชมพูพีช',
        primary: '#F0B8B0',
        secondary: '#D49188',
        accent: '#B65D4C',
      },
      {
        id: 'lemon_cream',
        nameTh: 'เหลืองนวล',
        primary: '#F5E4A8',
        secondary: '#DBC27A',
        accent: '#C47D3E',
      },
    ],
  },
  {
    id: 'eucalyptus',
    nameTh: 'ยูคาลิปตัส',
    nameEn: 'Eucalyptus',
    role: 'foliage',
    defaultScale: 1.02,
    baseHeight: 245,
    variants: [
      {
        id: 'sage_green',
        nameTh: 'เขียวเสจ',
        primary: '#8DA98E',
        secondary: '#6F8B70',
        accent: '#B2C8B2',
        stem: '#6D856E',
      },
      {
        id: 'silvery_teal',
        nameTh: 'เขียวอมฟ้า',
        primary: '#8CA8A2',
        secondary: '#6C8A84',
        accent: '#B4CBC6',
        stem: '#6B847E',
      },
      {
        id: 'olive_moss',
        nameTh: 'เขียวมะกอก',
        primary: '#98A478',
        secondary: '#79865B',
        accent: '#BCC6A2',
        stem: '#737E58',
      },
    ],
  },
  {
    id: 'monstera',
    nameTh: 'มอนสเตอร่า',
    nameEn: 'Monstera',
    role: 'foliage',
    defaultScale: 1.05,
    baseHeight: 230,
    variants: [
      {
        id: 'forest_sage',
        nameTh: 'เขียวใบไม้',
        primary: '#6D9372',
        secondary: '#527657',
        accent: '#8CB091',
        stem: '#597B5D',
      },
      {
        id: 'deep_olive',
        nameTh: 'เขียวเข้ม',
        primary: '#627E5B',
        secondary: '#486242',
        accent: '#829D7B',
        stem: '#4E6748',
      },
      {
        id: 'soft_fern',
        nameTh: 'เขียวเฟิร์น',
        primary: '#82A77C',
        secondary: '#658A5F',
        accent: '#A1C29B',
        stem: '#64855F',
      },
    ],
  },
];

export const FLOWER_MAP: Record<FlowerSpeciesId, FlowerSpec> = Object.fromEntries(
  FLOWERS.map((spec) => [spec.id, spec])
) as Record<FlowerSpeciesId, FlowerSpec>;

export interface WrapMaterialSpec {
  id: WrapMaterialId;
  nameTh: string;
  nameEn: string;
  color: string;
  foldColor: string;
  innerColor: string;
  edgeStroke: string;
  texture: 'kraft' | 'saa' | 'matte';
}

export const WRAP_MATERIALS: WrapMaterialSpec[] = [
  {
    id: 'kraft',
    nameTh: 'กระดาษคราฟท์',
    nameEn: 'Kraft Paper',
    color: '#D4B48C',
    foldColor: '#C19D72',
    innerColor: '#E4CDA9',
    edgeStroke: '#EEDBC0',
    texture: 'kraft',
  },
  {
    id: 'saa_cream',
    nameTh: 'กระดาษสาครีม',
    nameEn: 'Cream Saa',
    color: '#EFEBE1',
    foldColor: '#DFD7C8',
    innerColor: '#F7F4EC',
    edgeStroke: '#FFFDF8',
    texture: 'saa',
  },
  {
    id: 'saa_blush',
    nameTh: 'กระดาษสาชมพู',
    nameEn: 'Blush Saa',
    color: '#F1D9D5',
    foldColor: '#E1C0BB',
    innerColor: '#F9ECE9',
    edgeStroke: '#FFF7F6',
    texture: 'saa',
  },
  {
    id: 'pastel_blush',
    nameTh: 'พาสเทลชมพู',
    nameEn: 'Pastel Blush',
    color: '#F2C9CE',
    foldColor: '#E0AFB5',
    innerColor: '#F9E4E7',
    edgeStroke: '#FFF5F6',
    texture: 'matte',
  },
  {
    id: 'pastel_sage',
    nameTh: 'พาสเทลเสจ',
    nameEn: 'Pastel Sage',
    color: '#C7D8C6',
    foldColor: '#AFC4AE',
    innerColor: '#E2EDE1',
    edgeStroke: '#F4F9F3',
    texture: 'matte',
  },
  {
    id: 'pastel_butter',
    nameTh: 'พาสเทลครีมเนย',
    nameEn: 'Pastel Butter',
    color: '#F4E5B8',
    foldColor: '#E3CF98',
    innerColor: '#FAF2D8',
    edgeStroke: '#FFFDF0',
    texture: 'matte',
  },
  {
    id: 'pastel_sky',
    nameTh: 'พาสเทลฟ้า',
    nameEn: 'Pastel Sky',
    color: '#C9DBEA',
    foldColor: '#B0C6D9',
    innerColor: '#E5EFF7',
    edgeStroke: '#F5FAFE',
    texture: 'matte',
  },
];

export const WRAP_MATERIAL_MAP: Record<WrapMaterialId, WrapMaterialSpec> = Object.fromEntries(
  WRAP_MATERIALS.map((mat) => [mat.id, mat])
) as Record<WrapMaterialId, WrapMaterialSpec>;

export interface TieStyleSpec {
  id: TieStyleId;
  nameTh: string;
  color: string;
  shadowColor: string;
  highlightColor: string;
}

export const TIE_STYLES: TieStyleSpec[] = [
  {
    id: 'twine_jute',
    nameTh: 'เชือกปอธรรมชาติ',
    color: '#B69368',
    shadowColor: '#8E6D45',
    highlightColor: '#D4B58D',
  },
  {
    id: 'ribbon_cream',
    nameTh: 'ริบบิ้นครีม',
    color: '#F2EAD9',
    shadowColor: '#D8CCB5',
    highlightColor: '#FCF8F0',
  },
  {
    id: 'ribbon_rose',
    nameTh: 'ริบบิ้นชมพูตุ่น',
    color: '#DDA0A0',
    shadowColor: '#BC7C7C',
    highlightColor: '#F1C5C5',
  },
  {
    id: 'ribbon_sage',
    nameTh: 'ริบบิ้นเขียวเสจ',
    color: '#9BB59B',
    shadowColor: '#7A967A',
    highlightColor: '#BDD2BD',
  },
  {
    id: 'none',
    nameTh: 'ไม่ผูกโบว์',
    color: 'transparent',
    shadowColor: 'transparent',
    highlightColor: 'transparent',
  },
];

export const TIE_STYLE_MAP: Record<TieStyleId, TieStyleSpec> = Object.fromEntries(
  TIE_STYLES.map((tie) => [tie.id, tie])
) as Record<TieStyleId, TieStyleSpec>;

export interface WashiPatternSpec {
  id: WashiPatternId;
  nameTh: string;
  baseColor: string;
  accentColor: string;
  patternId: string;
}

export const WASHI_PATTERNS: WashiPatternSpec[] = [
  {
    id: 'gingham_rose',
    nameTh: 'ตารางชมพู',
    baseColor: '#F8EAE9',
    accentColor: '#DF9B9C',
    patternId: 'washi-gingham_rose',
  },
  {
    id: 'dots_sage',
    nameTh: 'จุดเขียวเสจ',
    baseColor: '#EEF4EC',
    accentColor: '#8DAF8E',
    patternId: 'washi-dots_sage',
  },
  {
    id: 'stripe_butter',
    nameTh: 'ลายทางเนย',
    baseColor: '#FAF2D7',
    accentColor: '#E2BA65',
    patternId: 'washi-stripe_butter',
  },
  {
    id: 'kraft_plain',
    nameTh: 'คราฟท์เรียบ',
    baseColor: '#D8B991',
    accentColor: '#BD9B6F',
    patternId: 'washi-kraft_plain',
  },
  {
    id: 'lavender_grid',
    nameTh: 'ตารางม่วงอ่อน',
    baseColor: '#F2EEF8',
    accentColor: '#A996CB',
    patternId: 'washi-lavender_grid',
  },
];

export const WASHI_PATTERN_MAP: Record<WashiPatternId, WashiPatternSpec> = Object.fromEntries(
  WASHI_PATTERNS.map((washi) => [washi.id, washi])
) as Record<WashiPatternId, WashiPatternSpec>;

export interface StickerSpec {
  id: StickerId;
  nameTh: string;
  bgColor: string;
  accentColor: string;
  labelTh?: string;
}

export const STICKERS: StickerSpec[] = [
  { id: 'heart', nameTh: 'หัวใจ', bgColor: '#E28A8A', accentColor: '#FFFDF9' },
  { id: 'sparkles', nameTh: 'ประกายดาว', bgColor: '#E9C46A', accentColor: '#FFFDF9' },
  { id: 'sun', nameTh: 'พระอาทิตย์', bgColor: '#F3D27A', accentColor: '#C97B42' },
  { id: 'smile', nameTh: 'ยิ้มหวาน', bgColor: '#F4DF8D', accentColor: '#4A4036' },
  { id: 'coffee', nameTh: 'แก้วกาแฟ', bgColor: '#D4B48C', accentColor: '#6E4E37' },
  { id: 'ribbon_mini', nameTh: 'โบว์จิ๋ว', bgColor: '#E7B5BC', accentColor: '#C57B86' },
  {
    id: 'tag_foryou',
    nameTh: 'ให้เธอนะ',
    bgColor: '#F7F1E5',
    accentColor: '#4A4036',
    labelTh: 'ให้เธอนะ',
  },
  {
    id: 'tag_fighting',
    nameTh: 'เก่งมาก',
    bgColor: '#EAEFD9',
    accentColor: '#495E45',
    labelTh: 'เก่งมาก',
  },
  {
    id: 'tag_missyou',
    nameTh: 'คิดถึงนะ',
    bgColor: '#F9E6E7',
    accentColor: '#8B4D54',
    labelTh: 'คิดถึงนะ',
  },
  { id: 'butterfly', nameTh: 'ผีเสื้อ', bgColor: '#B8C6E3', accentColor: '#697CA6' },
];

export const STICKER_MAP: Record<StickerId, StickerSpec> = Object.fromEntries(
  STICKERS.map((st) => [st.id, st])
) as Record<StickerId, StickerSpec>;

export interface NoteStockSpec {
  id: NoteStockId;
  nameTh: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
  accentColor: string;
}

export const NOTE_STOCKS: NoteStockSpec[] = [
  {
    id: 'cream',
    nameTh: 'กระดาษครีม',
    bgColor: '#FFFDF7',
    borderColor: '#E4DBC9',
    textColor: '#3A332C',
    accentColor: '#84796E',
  },
  {
    id: 'kraft',
    nameTh: 'กระดาษคราฟท์',
    bgColor: '#DFC4A0',
    borderColor: '#C2A076',
    textColor: '#382B1E',
    accentColor: '#6C553E',
  },
  {
    id: 'blush',
    nameTh: 'กระดาษชมพู',
    bgColor: '#F9E9E8',
    borderColor: '#E6C9C7',
    textColor: '#483434',
    accentColor: '#8F6A6A',
  },
  {
    id: 'sage',
    nameTh: 'กระดาษเขียวเสจ',
    bgColor: '#E8EFE6',
    borderColor: '#C8D6C5',
    textColor: '#323F33',
    accentColor: '#657866',
  },
];

export const NOTE_STOCK_MAP: Record<NoteStockId, NoteStockSpec> = Object.fromEntries(
  NOTE_STOCKS.map((stock) => [stock.id, stock])
) as Record<NoteStockId, NoteStockSpec>;

export interface BouquetPreset {
  id: string;
  nameTh: string;
  descriptionTh: string;
  wrapStyle: WrapStyle;
  items: BouquetItem[];
}

export const BOUQUET_PRESETS: BouquetPreset[] = [
  {
    id: 'sunny_friend',
    nameTh: 'ช่อสดใสให้เพื่อน',
    descriptionTh: 'ทานตะวัน เดซี่ และยูคาลิปตัสห่อกระดาษคราฟท์',
    wrapStyle: {
      material: 'kraft',
      innerMaterial: 'saa_cream',
      tie: 'twine_jute',
    },
    items: [
      {
        id: 'preset-sun-fol-1',
        kind: 'flower',
        assetId: 'eucalyptus',
        colorVariant: 'sage_green',
        x: 205,
        y: 288,
        scale: 1.04,
        angle: -24,
        zIndex: 1,
        stemBend: -8,
      },
      {
        id: 'preset-sun-fol-2',
        kind: 'flower',
        assetId: 'eucalyptus',
        colorVariant: 'olive_moss',
        x: 392,
        y: 292,
        scale: 1.02,
        angle: 23,
        zIndex: 2,
        stemBend: 9,
      },
      {
        id: 'preset-sun-fol-3',
        kind: 'flower',
        assetId: 'monstera',
        colorVariant: 'soft_fern',
        x: 300,
        y: 274,
        scale: 1.0,
        angle: -2,
        zIndex: 3,
        stemBend: 0,
      },
      {
        id: 'preset-sun-sec-1',
        kind: 'flower',
        assetId: 'daisy',
        colorVariant: 'ivory_white',
        x: 215,
        y: 356,
        scale: 0.9,
        angle: -22,
        zIndex: 4,
        stemBend: -10,
      },
      {
        id: 'preset-sun-sec-2',
        kind: 'flower',
        assetId: 'daisy',
        colorVariant: 'ivory_white',
        x: 388,
        y: 352,
        scale: 0.9,
        angle: 20,
        zIndex: 5,
        stemBend: 10,
      },
      {
        id: 'preset-sun-sec-3',
        kind: 'flower',
        assetId: 'babys_breath',
        colorVariant: 'butter_mist',
        x: 262,
        y: 305,
        scale: 0.94,
        angle: -10,
        zIndex: 6,
        stemBend: -4,
      },
      {
        id: 'preset-sun-sec-4',
        kind: 'flower',
        assetId: 'babys_breath',
        colorVariant: 'paper_white',
        x: 344,
        y: 308,
        scale: 0.92,
        angle: 11,
        zIndex: 7,
        stemBend: 5,
      },
      {
        id: 'preset-sun-foc-1',
        kind: 'flower',
        assetId: 'sunflower',
        colorVariant: 'warm_ochre',
        x: 302,
        y: 348,
        scale: 1.12,
        angle: 2,
        zIndex: 8,
        stemBend: 0,
      },
      {
        id: 'preset-sun-foc-2',
        kind: 'flower',
        assetId: 'sunflower',
        colorVariant: 'honey_gold',
        x: 248,
        y: 398,
        scale: 0.96,
        angle: -14,
        zIndex: 9,
        stemBend: -6,
      },
      {
        id: 'preset-sun-foc-3',
        kind: 'flower',
        assetId: 'sunflower',
        colorVariant: 'warm_ochre',
        x: 358,
        y: 396,
        scale: 0.96,
        angle: 15,
        zIndex: 10,
        stemBend: 6,
      },
      {
        id: 'preset-sun-acc-1',
        kind: 'sticker',
        assetId: 'tag_foryou',
        colorVariant: 'default',
        x: 244,
        y: 526,
        scale: 0.92,
        angle: -11,
        zIndex: 50,
        isManual: true,
      },
    ],
  },
  {
    id: 'pastel_soft',
    nameTh: 'ช่อพาสเทลละมุน',
    descriptionTh: 'กุหลาบ ทิวลิป และไฮเดรนเยียห่อกระดาษสาชมพู',
    wrapStyle: {
      material: 'saa_blush',
      innerMaterial: 'saa_cream',
      tie: 'ribbon_rose',
    },
    items: [
      {
        id: 'preset-pas-fol-1',
        kind: 'flower',
        assetId: 'eucalyptus',
        colorVariant: 'silvery_teal',
        x: 204,
        y: 294,
        scale: 1.0,
        angle: -25,
        zIndex: 1,
        stemBend: -9,
      },
      {
        id: 'preset-pas-fol-2',
        kind: 'flower',
        assetId: 'eucalyptus',
        colorVariant: 'silvery_teal',
        x: 396,
        y: 292,
        scale: 1.0,
        angle: 25,
        zIndex: 2,
        stemBend: 9,
      },
      {
        id: 'preset-pas-sec-1',
        kind: 'flower',
        assetId: 'lavender',
        colorVariant: 'classic_lilac',
        x: 246,
        y: 282,
        scale: 0.96,
        angle: -12,
        zIndex: 3,
        stemBend: -5,
      },
      {
        id: 'preset-pas-sec-2',
        kind: 'flower',
        assetId: 'tulip',
        colorVariant: 'rose_pink',
        x: 356,
        y: 300,
        scale: 0.94,
        angle: 14,
        zIndex: 4,
        stemBend: 5,
      },
      {
        id: 'preset-pas-foc-1',
        kind: 'flower',
        assetId: 'hydrangea',
        colorVariant: 'soft_lilac',
        x: 298,
        y: 328,
        scale: 1.08,
        angle: -3,
        zIndex: 5,
        stemBend: 0,
      },
      {
        id: 'preset-pas-sec-3',
        kind: 'flower',
        assetId: 'tulip',
        colorVariant: 'coral_peach',
        x: 218,
        y: 368,
        scale: 0.92,
        angle: -20,
        zIndex: 6,
        stemBend: -8,
      },
      {
        id: 'preset-pas-foc-2',
        kind: 'flower',
        assetId: 'rose',
        colorVariant: 'dusty_rose',
        x: 274,
        y: 396,
        scale: 1.04,
        angle: -8,
        zIndex: 7,
        stemBend: -3,
      },
      {
        id: 'preset-pas-foc-3',
        kind: 'flower',
        assetId: 'rose',
        colorVariant: 'butter_cream',
        x: 344,
        y: 384,
        scale: 1.0,
        angle: 11,
        zIndex: 8,
        stemBend: 4,
      },
      {
        id: 'preset-pas-sec-4',
        kind: 'flower',
        assetId: 'babys_breath',
        colorVariant: 'blush_mist',
        x: 392,
        y: 364,
        scale: 0.9,
        angle: 22,
        zIndex: 9,
        stemBend: 8,
      },
      {
        id: 'preset-pas-acc-1',
        kind: 'washi',
        assetId: 'gingham_rose',
        colorVariant: 'default',
        x: 348,
        y: 622,
        scale: 0.78,
        angle: -26,
        zIndex: 50,
        isManual: true,
      },
      {
        id: 'preset-pas-acc-2',
        kind: 'sticker',
        assetId: 'heart',
        colorVariant: 'default',
        x: 248,
        y: 522,
        scale: 0.85,
        angle: -9,
        zIndex: 51,
        isManual: true,
      },
    ],
  },
  {
    id: 'minimal_saa',
    nameTh: 'ช่อมินิมอลกระดาษสา',
    descriptionTh: 'ลิลลี่ขาว เดซี่ และยิปโซห่อกระดาษสาครีม',
    wrapStyle: {
      material: 'saa_cream',
      innerMaterial: 'pastel_sage',
      tie: 'ribbon_sage',
    },
    items: [
      {
        id: 'preset-min-fol-1',
        kind: 'flower',
        assetId: 'monstera',
        colorVariant: 'forest_sage',
        x: 220,
        y: 296,
        scale: 1.02,
        angle: -20,
        zIndex: 1,
        stemBend: -7,
      },
      {
        id: 'preset-min-fol-2',
        kind: 'flower',
        assetId: 'eucalyptus',
        colorVariant: 'sage_green',
        x: 378,
        y: 276,
        scale: 1.06,
        angle: 18,
        zIndex: 2,
        stemBend: 7,
      },
      {
        id: 'preset-min-sec-1',
        kind: 'flower',
        assetId: 'babys_breath',
        colorVariant: 'paper_white',
        x: 288,
        y: 292,
        scale: 0.98,
        angle: -3,
        zIndex: 3,
        stemBend: 0,
      },
      {
        id: 'preset-min-foc-1',
        kind: 'flower',
        assetId: 'lily',
        colorVariant: 'warm_white',
        x: 316,
        y: 350,
        scale: 1.06,
        angle: 7,
        zIndex: 4,
        stemBend: 3,
      },
      {
        id: 'preset-min-foc-2',
        kind: 'flower',
        assetId: 'lily',
        colorVariant: 'lemon_cream',
        x: 242,
        y: 382,
        scale: 0.96,
        angle: -16,
        zIndex: 5,
        stemBend: -6,
      },
      {
        id: 'preset-min-sec-2',
        kind: 'flower',
        assetId: 'daisy',
        colorVariant: 'ivory_white',
        x: 384,
        y: 368,
        scale: 0.88,
        angle: 20,
        zIndex: 6,
        stemBend: 8,
      },
      {
        id: 'preset-min-sec-3',
        kind: 'flower',
        assetId: 'daisy',
        colorVariant: 'soft_butter',
        x: 304,
        y: 414,
        scale: 0.86,
        angle: -5,
        zIndex: 7,
        stemBend: -2,
      },
      {
        id: 'preset-min-acc-1',
        kind: 'sticker',
        assetId: 'sparkles',
        colorVariant: 'default',
        x: 348,
        y: 516,
        scale: 0.86,
        angle: 12,
        zIndex: 50,
        isManual: true,
      },
    ],
  },
];
