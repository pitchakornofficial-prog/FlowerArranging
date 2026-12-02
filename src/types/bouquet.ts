export type FlowerSpeciesId =
  | 'rose'
  | 'tulip'
  | 'sunflower'
  | 'daisy'
  | 'lavender'
  | 'babys_breath'
  | 'hydrangea'
  | 'lily'
  | 'eucalyptus'
  | 'monstera';

export type StickerId =
  | 'heart'
  | 'sparkles'
  | 'sun'
  | 'smile'
  | 'coffee'
  | 'ribbon_mini'
  | 'tag_foryou'
  | 'tag_fighting'
  | 'tag_missyou'
  | 'butterfly';

export type WashiPatternId =
  | 'gingham_rose'
  | 'dots_sage'
  | 'stripe_butter'
  | 'kraft_plain'
  | 'lavender_grid';

export type WrapMaterialId =
  | 'kraft'
  | 'saa_cream'
  | 'saa_blush'
  | 'pastel_blush'
  | 'pastel_sage'
  | 'pastel_butter'
  | 'pastel_sky';

export type TieStyleId =
  | 'twine_jute'
  | 'ribbon_cream'
  | 'ribbon_rose'
  | 'ribbon_sage'
  | 'none';

export type NoteStockId = 'cream' | 'kraft' | 'blush' | 'sage';

export type BotanicalRole = 'focal' | 'secondary' | 'foliage';

export interface BouquetItem {
  id: string;
  kind: 'flower' | 'sticker' | 'washi';
  assetId: string;
  colorVariant: string;
  x: number;
  y: number;
  scale: number;
  angle: number;
  zIndex: number;
  stemBend?: number;
  isManual?: boolean;
}

export interface WrapStyle {
  material: WrapMaterialId;
  innerMaterial: WrapMaterialId;
  tie: TieStyleId;
}

export interface NoteCardData {
  senderName: string;
  recipientName: string;
  message: string;
  stock: NoteStockId;
  fastener: WashiPatternId;
}

export interface BouquetRecord {
  id?: string;
  slug: string;
  sender_name: string;
  recipient_name: string;
  note_message: string;
  note_style: {
    stock: NoteStockId;
    fastener: WashiPatternId;
  };
  wrap_style: WrapStyle;
  items: BouquetItem[];
  preview_image_url?: string | null;
  open_count: number;
  created_at?: string;
}

export const STAGE_WIDTH = 600;
export const STAGE_HEIGHT = 750;
export const TIE_ANCHOR_X = 300;
export const TIE_ANCHOR_Y = 560;
