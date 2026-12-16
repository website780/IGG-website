import { serviceCloud, serviceData, serviceManaged, serviceSecurity, type Photo } from '@/content/photos';
import type { PillarId } from '@/content/home';

/*
 * The photo on each service card on the homepage. All four are free Unsplash photos, kept at 2000px in
 * src/assets/photos. pos keeps the people in the crop, as the narrow cards show only part of the photo's width.
 */
export const SERVICE_PHOTOS: Record<PillarId, { photo: Photo; pos: string }> = {
  // https://unsplash.com/photos/RbC4-8CdbVQ (RUT MIIT)
  managed: { photo: serviceManaged, pos: '0% 50%' },
  // https://unsplash.com/photos/mFe0HCCnJ88 (ThisisEngineering)
  security: { photo: serviceSecurity, pos: '88% 50%' },
  // https://unsplash.com/photos/B6JINerWMz0 (Luke Peters), cut on the right to leave out a web page on the screen
  cloud: { photo: serviceCloud, pos: '60% 50%' },
  // https://unsplash.com/photos/6dm4JH8xS7o (Vitaly Gariev)
  data: { photo: serviceData, pos: '42% 50%' },
};
