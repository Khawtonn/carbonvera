// API calls for CarbonVera. getCoordinates written by Khawton;
// (Claude Code, guided mode) getDistanceKm and getCo2eKg added in the same pattern.
const ORS_KEY = import.meta.env.VITE_ORS_API_KEY
const CLIMATIQ_KEY = import.meta.env.VITE_CLIMATIQ_API_KEY

// OpenRouteService (HeiGIT): city name -> [longitude, latitude]
export async function getCoordinates(city) {
    const url = "https://api.heigit.org/pelias/v1/search?size=1&text=" + encodeURIComponent(city)
    const response = await fetch(url, { headers: { Authorization: ORS_KEY } })
    const data = await response.json();
    return data.features[0].geometry.coordinates;
}

// OpenRouteService (HeiGIT): two cities -> road distance in km
export async function getDistanceKm(origin, destination) {
    const start = await getCoordinates(origin)
    const end = await getCoordinates(destination)
    const url = "https://api.heigit.org/openrouteservice/v2/directions/driving-car?start=" + start.join(",") + "&end=" + end.join(",")
    const response = await fetch(url, { headers: { Authorization: ORS_KEY } })
    // Suggested by Claude: there is no road route across an ocean (e.g. Seattle -> Tokyo),
    // so fall back to the straight-line distance instead of failing.
    if (!response.ok) {
        return straightLineKm(start, end)
    }
    const data = await response.json();
    return data.features[0].properties.summary.distance / 1000; // the API gives meters
}

// Suggested by Claude: straight-line ("as the crow flies") distance between two
// [longitude, latitude] points, using the haversine formula. Used when there is no road route.
function straightLineKm([lon1, lat1], [lon2, lat2]) {
    const toRad = (deg) => (deg * Math.PI) / 180
    const dLat = toRad(lat2 - lat1)
    const dLon = toRad(lon2 - lon1)
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
    return 6371 * 2 * Math.asin(Math.sqrt(a)) // 6371 km = Earth's radius
}

const EMISSION_FACTORS = {
    Ground: "freight_vehicle-vehicle_type_truck_medium_or_heavy-fuel_source_na-vehicle_weight_na-percentage_load_na",
    Rail: "freight_train-route_type_na-fuel_type_na",
    Ocean: "sea_freight-vessel_type_cargo-route_type_na-vessel_length_na-tonnage_na-fuel_source_na",
    Air: "freight_flight-route_type_na-distance_na-weight_na-rf_na",
}

// Climatiq: weight + distance + mode -> kg CO2e
export async function getCo2eKg(weightKg, distanceKm, mode) {
    const url = "https://api.climatiq.io/data/v1/estimate"
    const response = await fetch(url, {
        method: "POST", // POST sends data in the body, unlike the GET requests above
        headers: { Authorization: "Bearer " + CLIMATIQ_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({
            emission_factor: {
                activity_id: EMISSION_FACTORS[mode],
                source: "EPA",
                region: "US",
                data_version: "^21",
            },
            parameters: {
                weight: weightKg,
                weight_unit: "kg",
                distance: distanceKm,
                distance_unit: "km",
            },
        }),
    })
    const data = await response.json();
    // Suggested by Claude: stop with a clear message (e.g. monthly limit reached) instead of returning undefined
    if (!response.ok) {
        throw new Error("Climatiq: " + data.message)
    }
    return data.co2e;
}

