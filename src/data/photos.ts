/**
 * The site's photographs, with their credits.
 *
 * The same files bundu.org uses (bundu-labs/marketing,
 * apps/bundu/src/data/photos.ts), all from Unsplash under the Unsplash
 * License (https://unsplash.com/license). The licence asks for no credit;
 * one is shown wherever a photo appears all the same.
 *
 * They are stock photographs, and every credit says so: a school reading
 * this site must never take the people in them for Nyuchi Learning's own
 * schools, teachers or learners. Alt text describes what is in the frame
 * and never guesses who anyone is. `place` is set only where the photo or
 * its photographer states it.
 */
import type { ImageMetadata } from "astro";
import accraStudents from "../assets/photos/accra-students.jpg";
import classroom from "../assets/photos/classroom.jpg";
import farmersGreens from "../assets/photos/farmers-greens.jpg";
import kigali from "../assets/photos/kigali.jpg";
import kopjes from "../assets/photos/kopjes.jpg";
import victoriaFalls from "../assets/photos/victoria-falls.jpg";

export interface Photo {
  src: ImageMetadata;
  alt: string;
  /** Where it was taken, when the photo or photographer says so. */
  place?: string;
  /** Where a crop anchors: sharp's `position`, not a CSS percentage. */
  focus: "attention" | "centre";
  photographer: string;
  profileUrl: string;
  photoUrl: string;
}

/* Unsplash asks that credit links carry these parameters. */
const ref = "?utm_source=nyuchi_learning&utm_medium=referral";
const credit = (username: string, id: string) => ({
  profileUrl: `https://unsplash.com/@${username}${ref}`,
  photoUrl: `https://unsplash.com/photos/${id}${ref}`,
});

export const PHOTOS = {
  classroom: {
    src: classroom,
    alt: "A teacher leaning over to help a group of young children at their desks.",
    focus: "attention",
    photographer: "Oscar Omondi",
    ...credit("xodusdigitals", "Xz5kTUYAu9A"),
  },
  accraStudents: {
    src: accraStudents,
    alt: "A crowd of students in striped uniforms gathered close together, listening.",
    place: "Accra, Ghana",
    focus: "attention",
    photographer: "Ato Aikins",
    ...credit("ato_aikins", "y842V6cRTKM"),
  },
  kigali: {
    src: kigali,
    alt: "Rooftops and trees across a hillside city, with hills in the distance.",
    place: "Nyamirambo, Kigali, Rwanda",
    focus: "centre",
    photographer: "Protais Benjamin Mugenzi",
    ...credit("benji1909", "Mu5wl2HdVh4"),
  },
  kopjes: {
    src: kopjes,
    alt: "Granite kopjes rising above open bush and grassland under a clear blue sky.",
    focus: "centre",
    photographer: "Rutendo Petros",
    ...credit("ru_petros", "LozNVrK-dJU"),
  },
  victoriaFalls: {
    src: victoriaFalls,
    alt: "Victoria Falls at sunrise, water falling into the gorge between green forest.",
    place: "Victoria Falls, Zimbabwe",
    focus: "centre",
    photographer: "Ed Wingate",
    ...credit("ed_wingate", "x-tYGWDu1Sc"),
  },
  farmersGreens: {
    src: farmersGreens,
    alt: "A woman in a headwrap holding up a freshly cut leafy green in a field, a second farmer harvesting behind her.",
    focus: "attention",
    photographer: "Richard Nyoni",
    ...credit("richard_nyoni", "HzdCcbUDCbo"),
  },
} satisfies Record<string, Photo>;
