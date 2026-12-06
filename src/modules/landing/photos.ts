import type { StaticImageData } from "next/image";

import bowlingBalls from "./assets/photos/bowling-balls.webp";
import bowling from "./assets/photos/bowling.webp";
import cafeDessert from "./assets/photos/cafe-dessert.webp";
import cafeLatte from "./assets/photos/cafe-latte.webp";
import cafeLights from "./assets/photos/cafe-lights.webp";
import cafeModern from "./assets/photos/cafe-modern.webp";
import cafeWarm from "./assets/photos/cafe-warm.webp";
import cafe from "./assets/photos/cafe.webp";
import courtBasketball from "./assets/photos/court-basketball.webp";
import courtOutdoor from "./assets/photos/court-outdoor.webp";
import courtTennis from "./assets/photos/court-tennis.webp";
import gymCardio from "./assets/photos/gym-cardio.webp";
import gym from "./assets/photos/gym.webp";
import peopleCafePhone from "./assets/photos/people-cafe-phone.webp";
import peopleFriends from "./assets/photos/people-friends.webp";
import peopleHangout from "./assets/photos/people-hangout.webp";
import peoplePhone from "./assets/photos/people-phone.webp";
import peopleSelfieGroup from "./assets/photos/people-selfie-group.webp";
import peopleSelfie from "./assets/photos/people-selfie.webp";
import peopleSunset from "./assets/photos/people-sunset.webp";
import peopleTablePhones from "./assets/photos/people-table-phones.webp";
import pickleballBalls from "./assets/photos/pickleball-balls.webp";
import pickleballCourts from "./assets/photos/pickleball-courts.webp";
import pickleball from "./assets/photos/pickleball.webp";
import snookerIndoor from "./assets/photos/snooker-indoor.webp";
import snooker from "./assets/photos/snooker.webp";
import turfCricket from "./assets/photos/turf-cricket.webp";
import turfFutsal from "./assets/photos/turf-futsal.webp";
import turf from "./assets/photos/turf.webp";

/**
 * Landing photos as static imports, so Next knows their size, gives each a
 * blur placeholder and serves them from hashed, long-cached URLs.
 */
export const photoFiles = {
  "bowling-balls.webp": bowlingBalls,
  "bowling.webp": bowling,
  "cafe-dessert.webp": cafeDessert,
  "cafe-latte.webp": cafeLatte,
  "cafe-lights.webp": cafeLights,
  "cafe-modern.webp": cafeModern,
  "cafe-warm.webp": cafeWarm,
  "cafe.webp": cafe,
  "court-basketball.webp": courtBasketball,
  "court-outdoor.webp": courtOutdoor,
  "court-tennis.webp": courtTennis,
  "gym-cardio.webp": gymCardio,
  "gym.webp": gym,
  "people-cafe-phone.webp": peopleCafePhone,
  "people-friends.webp": peopleFriends,
  "people-hangout.webp": peopleHangout,
  "people-phone.webp": peoplePhone,
  "people-selfie-group.webp": peopleSelfieGroup,
  "people-selfie.webp": peopleSelfie,
  "people-sunset.webp": peopleSunset,
  "people-table-phones.webp": peopleTablePhones,
  "pickleball-balls.webp": pickleballBalls,
  "pickleball-courts.webp": pickleballCourts,
  "pickleball.webp": pickleball,
  "snooker-indoor.webp": snookerIndoor,
  "snooker.webp": snooker,
  "turf-cricket.webp": turfCricket,
  "turf-futsal.webp": turfFutsal,
  "turf.webp": turf,
} satisfies Record<string, StaticImageData>;

export type PhotoFile = keyof typeof photoFiles;
