import type { ImageSourcePropType } from 'react-native';
import { isPink } from './theme';

export const cover: ImageSourcePropType = isPink ? require('../../assets/images-pink/cover.png') : require('../../assets/images/cover.png');
export const salonImages: Record<string, ImageSourcePropType> = {
  a: isPink ? require('../../assets/images-pink/salon-a.png') : require('../../assets/images/salon-a.png'),
  b: isPink ? require('../../assets/images-pink/salon-b.png') : require('../../assets/images/salon-b.png'),
  c: isPink ? require('../../assets/images-pink/salon-c.png') : require('../../assets/images/salon-c.png'),
  d: isPink ? require('../../assets/images-pink/salon-d.png') : require('../../assets/images/salon-d.png'),
};
export const portraits: Record<string, ImageSourcePropType> = {
  dilani: isPink ? require('../../assets/images-pink/dilani.png') : require('../../assets/images/dilani.png'),
  kasun: isPink ? require('../../assets/images-pink/kasun.png') : require('../../assets/images/kasun.png'),
  ruwani: isPink ? require('../../assets/images-pink/ruwani.png') : require('../../assets/images/ruwani.png'),
  nimali: isPink ? require('../../assets/images-pink/nimali.png') : require('../../assets/images/nimali.png'),
};

// Artwork used only by the pink design.
export const hero: ImageSourcePropType = require('../../assets/images-pink/hero.png');
export const loginArt: ImageSourcePropType = require('../../assets/images-pink/login.png');
export const offerArt: ImageSourcePropType = require('../../assets/images-pink/offer.png');
export const serviceImages: Record<string, ImageSourcePropType> = {
  cut: require('../../assets/images-pink/service-cut.png'),
  colour: require('../../assets/images-pink/service-colour.png'),
  keratin: require('../../assets/images-pink/service-keratin.png'),
  facial: require('../../assets/images-pink/service-facial.png'),
  manicure: require('../../assets/images-pink/service-manicure.png'),
  nailart: require('../../assets/images-pink/service-nailart.png'),
  bridal: require('../../assets/images-pink/service-bridal.png'),
  beard: require('../../assets/images-pink/service-beard.png'),
  menscut: require('../../assets/images-pink/service-menscut.png'),
  hairspa: require('../../assets/images-pink/service-hairspa.png'),
  massage: require('../../assets/images-pink/service-massage.png'),
  conditioning: require('../../assets/images-pink/service-conditioning.png'),
};
