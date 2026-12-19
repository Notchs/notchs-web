/**
 * Where a venue can be, for the location dropdowns: the cities Notchs is in
 * or is coming to, by state. Add a city here when Notchs opens there.
 */
export const VENUE_LOCATIONS: Record<string, Record<string, string[]>> = {
  India: {
    Delhi: ["Delhi NCR"],
    Gujarat: ["Ahmedabad", "Surat"],
    Karnataka: ["Bengaluru"],
    Maharashtra: ["Mumbai", "Pune"],
    Rajasthan: ["Jaipur"],
    Telangana: ["Hyderabad"],
  },
};

export const countryOptions = () => Object.keys(VENUE_LOCATIONS);

export const stateOptions = (country: string) =>
  Object.keys(VENUE_LOCATIONS[country] ?? {});

export const cityOptions = (country: string, state: string) =>
  VENUE_LOCATIONS[country]?.[state] ?? [];

/** The state a city is in, for venues whose API record has only the city. */
export function stateOfCity(city: string, country = "India") {
  const states = VENUE_LOCATIONS[country] ?? {};
  return (
    Object.keys(states).find((state) => states[state].includes(city)) ?? ""
  );
}
