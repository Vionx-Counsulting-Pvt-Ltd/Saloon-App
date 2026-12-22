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
