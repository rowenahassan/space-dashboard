let navBtn = document.querySelectorAll("nav a");
let section = document.querySelectorAll("section");

let loading = document.querySelectorAll(".loading");
let apodDateInput = document.getElementById("apod-date-input");
let dateSpan = document.querySelector(".date-input-wrapper span");
let loadDateBtn = document.getElementById("load-date-btn");
let todayApodBtn = document.getElementById("today-apod-btn");
let apodImage = document.getElementById("apod-image");
let apodLoading = document.getElementById("apod-loading");
let viewFullImg = document.getElementById("viewFullImg");

let launchStatus = document.getElementById("launchStatus");
let daysUntilLaunchArea = document.getElementById("daysUntilLaunchArea");
let launchImg = document.getElementById("launchImg");

let planetsGrid = document.getElementById("planets-grid");
let planetDetailImage = document.getElementById("planet-detail-image");
let planetMoons = document.getElementById("planet-moons");
let planetDiscoverer = document.getElementById("planet-discoverer");
let planetDiscoveryDate = document.getElementById("planet-discovery-date");
let planetInclination = document.getElementById("planet-inclination");
let planetTemp = document.getElementById("planet-temp");

function showLoadingText() {
  for (const load of loading) {
    load.classList.remove("hidden");
  }
}
function hideLoadingText() {
  for (const load of loading) {
    load.classList.add("hidden");
  }
}

for (const btn of navBtn) {
  btn.addEventListener("click", function () {
    for (const item of navBtn) {
      item.classList.remove("active");
    }
    this.classList.add("active");
    let dataBtn = this.getAttribute("data-section");

    for (const sec of section) {
      sec.classList.add("hidden");
      let dataSection = sec.getAttribute("data-section");

      if (dataBtn === dataSection) {
        sec.classList.remove("hidden");
      }
    }
  });
}

showLoadingText();
apodImage.classList.add("hidden");
apodLoading.classList.remove("hidden");

let dateFormatShort = {
  month: "short",
  day: "numeric",
  year: "numeric",
};
let dateFormatLong = {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
};
dateSpan.innerHTML = new Date().toLocaleDateString("en-US", dateFormatShort);

let fullImgUrl = "";
viewFullImg.addEventListener("click", function () {
  if (fullImgUrl) window.open(fullImgUrl, "_blank");
});

apodDateInput.addEventListener("change", function () {
  if (!this.value) {
    dateSpan.innerHTML = "Select a date";
    return;
  }

  const dateInput = new Date(this.value);
  const formattedInputDate = dateInput.toLocaleDateString(
    "en-US",
    dateFormatShort
  );
  dateSpan.innerHTML = formattedInputDate;
});

async function getTodayData(dateInp = null) {
  try {
    let url =
      "https://api.nasa.gov/planetary/apod?api_key=x5hmuXDbfE6nM00cgKikVAGHgJNoVnM935QLlgUv";
    if (dateInp) {
      url += `&date=${dateInp}`;
    }
    const response = await fetch(url);
    const data = await response.json();

    // date text
    const date = new Date(data.date);
    const formattedDate = date.toLocaleDateString("en-US", dateFormatLong);
    document.getElementById("apod-date").innerHTML = formattedDate;

    // image
    if (data.url && data.media_type === "image") {
      apodImage.setAttribute("src", `${data.url}`);
      apodImage.setAttribute("alt", `${data.title}`);
      apodImage.classList.remove("hidden");
    }
    apodLoading.classList.add("hidden");

    fullImgUrl = data.hdurl || data.url;

    document.getElementById("apod-title").innerHTML = data.title;
    document.getElementById("apod-date-detail").innerHTML = formattedDate;
    document.getElementById("apod-explanation").innerHTML = data.explanation;
    let copyright = data.copyright;
    if (copyright) {
      document.getElementById("apod-copyright").classList.remove("hidden");
      document.getElementById("copyright").innerHTML = copyright;
    }
    document.getElementById("apod-date-info").innerHTML = formattedDate;
    let mediaType = data.media_type;
    document.getElementById("apod-media-type").innerHTML =
      mediaType.charAt(0).toUpperCase() + mediaType.slice(1);

    hideLoadingText();
  } catch (error) {
    console.log(error);
  }
}
getTodayData();

todayApodBtn.addEventListener("click", function () {
  const today = new Date();
  const todayFormat = today.toLocaleDateString("en-US", dateFormatShort);
  const todayStr = today.toISOString().split("T")[0];
  apodDateInput.value = todayStr;
  dateSpan.innerHTML = todayFormat;
  getTodayData();
});
loadDateBtn.addEventListener("click", function () {
  getTodayData(apodDateInput.value);
});

async function getUpcomingLaunches() {
  try {
    const response = await fetch(
      "https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=10"
    );
    const fullData = await response.json();
    const data = fullData.results;

    const mainLaunch = data[0];
    const otherLaunches = data.slice(1, 10);

    launchStatus.innerHTML = mainLaunch.status.abbrev;
    switch (mainLaunch.status.abbrev) {
      case "Go":
      case "Success":
        launchStatus.classList.add("bg-green-500/20", "text-green-400");
        break;
      case "TBD":
      case "TBC":
        launchStatus.classList.add("bg-yellow-500/20", "text-yellow-400");
        break;
      default:
        launchStatus.classList.add("bg-slate-500/20", "text-slate-400");
        break;
    }

    document.getElementById("launchName").innerHTML = mainLaunch.name;
    document.getElementById("launchServiceProviderName").innerHTML =
      mainLaunch.launch_service_provider.name;
    document.getElementById("rocketName").innerHTML =
      mainLaunch.rocket.configuration.name;

    const launchDate = new Date(mainLaunch.net);
    const today = new Date();
    const diff = launchDate - today;
    const daysUntilLaunch = Math.ceil(diff / (1000 * 60 * 60 * 24));

    if (daysUntilLaunch <= 0) {
      daysUntilLaunchArea.classList.replace("inline-flex", "hidden");
    } else {
      daysUntilLaunchArea.classList.replace("hidden", "inline-flex");
      document.getElementById("daysUntilLaunch").innerHTML = daysUntilLaunch;
    }
    const launchDateFormat = launchDate.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    document.getElementById("launchDate").innerHTML = launchDateFormat;

    const launchTime = launchDate.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "UTC",
    });
    document.getElementById("launchTime").innerHTML = launchTime;
    document.getElementById("location").innerHTML =
      mainLaunch.pad.location.name;
    document.getElementById("country").innerHTML = mainLaunch.pad.country.name;

    document.getElementById("description").innerHTML =
      mainLaunch.mission?.description;

    const mainLaunchImg =
      mainLaunch.image?.image_url || "./images/launch-placeholder.png";
    launchImg.setAttribute("src", mainLaunchImg);
    launchImg.setAttribute("alt", mainLaunch.name);

    let box = "";
    for (let i = 0; i < otherLaunches.length; i++) {
      const otherLaunchesDate = new Date(otherLaunches[i].net);
      const otherLaunchesDateFormat = otherLaunchesDate.toLocaleDateString(
        "en-US",
        {
          month: "short",
          day: "numeric",
          year: "numeric",
        }
      );
      const otherLaunchesTime = otherLaunchesDate.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "UTC",
      });
      box += `
        <div
              class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer"
            >
              <div
                class="relative h-48 bg-slate-900/50 flex items-center justify-center"
              >
                <img class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" src="${
                  otherLaunches[i].image?.image_url
                    ? otherLaunches[i].image.image_url
                    : "./images/launch-placeholder.png"
                }" alt="${otherLaunches[i].name}">
                <div class="absolute top-3 right-3">
                  <span
                    class="px-3 py-1 bg-green-500/90 text-white backdrop-blur-sm rounded-full text-xs font-semibold"
                  >
                    ${otherLaunches[i].status.abbrev}
                  </span>
                </div>
              </div>
              <div class="p-5">
                <div class="mb-3">
                  <h4
                    class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors"
                  >
                    ${otherLaunches[i].name}
                  </h4>
                  <p class="text-sm text-slate-400 flex items-center gap-2">
                    <i class="fas fa-building text-xs"></i>
                    ${otherLaunches[i].launch_service_provider.name}
                  </p>
                </div>
                <div class="space-y-2 mb-4">
                  <div class="flex items-center gap-2 text-sm">
                    <i class="fas fa-calendar text-slate-500 w-4"></i>
                    <span class="text-slate-300">${otherLaunchesDateFormat}</span>
                  </div>
                  <div class="flex items-center gap-2 text-sm">
                    <i class="fas fa-clock text-slate-500 w-4"></i>
                    <span class="text-slate-300">${otherLaunchesTime} UTC</span>
                  </div>
                  <div class="flex items-center gap-2 text-sm">
                    <i class="fas fa-rocket text-slate-500 w-4"></i>
                    <span class="text-slate-300">${
                      otherLaunches[i].rocket.configuration.name
                    }</span>
                  </div>
                  <div class="flex items-center gap-2 text-sm">
                    <i class="fas fa-map-marker-alt text-slate-500 w-4"></i>
                    <span class="text-slate-300 line-clamp-1">${
                      otherLaunches[i].pad.location.name
                    }</span>
                  </div>
                </div>
                <div
                  class="flex items-center gap-2 pt-4 border-t border-slate-700"
                >
                  <button
                    class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold"
                  >
                    Details
                  </button>
                  <button
                    class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"
                  >
                    <i class="far fa-heart"></i>
                  </button>
                </div>
              </div>
            </div>
        `;
    }
    document.getElementById("launches-grid").innerHTML = box;

    hideLoadingText();
  } catch (error) {
    console.log(error);
  }
}
getUpcomingLaunches();

function showPlanetDetails(planet) {
  planetDetailImage.setAttribute("src", `${planet.image}`);
  planetDetailImage.setAttribute("alt", `${planet.englishName}`);
  document.getElementById("planet-detail-name").innerHTML = planet.englishName;
  document.getElementById("planet-detail-description").innerHTML =
    planet.description;
  document.getElementById("planet-distance").innerHTML = (
    planet.semimajorAxis / 1000000
  ).toFixed(1);
  document.getElementById("planet-radius").innerHTML = Math.round(
    planet.meanRadius
  );
  document.getElementById(
    "planet-mass"
  ).innerHTML = `${planet.mass.massValue} × 10^${planet.mass.massExponent} kg`;
  document.getElementById("planet-density").innerHTML =
    planet.density.toFixed(2);
  document.getElementById("planet-orbital-period").innerHTML =
    planet.sideralOrbit.toFixed(2);
  document.getElementById("planet-rotation").innerHTML =
    planet.sideralRotation.toFixed(2);
  if (planet.moons) {
    planetMoons.innerHTML = planet.moons.length;
  } else {
    planetMoons.innerHTML = "0";
  }
  document.getElementById("planet-gravity").innerHTML =
    planet.gravity.toFixed(2);

  if (planet.discoveredBy) {
    planetDiscoverer.innerHTML = planet.discoveredBy;
  } else {
    planetDiscoverer.innerHTML = "Known since antiquity";
  }
  if (planet.discoveryDate) {
    planetDiscoveryDate.innerHTML = planet.discoveryDate;
  } else {
    planetDiscoveryDate.innerHTML = "Ancient times";
  }
  document.getElementById("planet-body-type").innerHTML = planet.bodyType;
  document.getElementById(
    "planet-volume"
  ).innerHTML = `${planet.vol.volValue} × 10^${planet.vol.volExponent} km³`;

  document.getElementById(
    "mass"
  ).innerHTML = `Mass: ${planet.mass.massValue} × 10^${planet.mass.massExponent} kg`;
  document.getElementById(
    "surfaceGravity"
  ).innerHTML = `Surface gravity: ${planet.gravity} m/s²`;
  document.getElementById(
    "density"
  ).innerHTML = `Density: ${planet.density} g/cm³`;
  document.getElementById(
    "axialTilt"
  ).innerHTML = `Axial tilt: ${planet.axialTilt}°`;

  document.getElementById("planet-perihelion").innerHTML = `${(
    planet.perihelion / 1000000
  ).toFixed(1)}M km`;
  document.getElementById("planet-aphelion").innerHTML = `${(
    planet.aphelion / 1000000
  ).toFixed(1)}M km`;
  document.getElementById("planet-eccentricity").innerHTML =
    planet.eccentricity.toFixed(5);
  if (planet.inclination) {
    planetInclination.innerHTML = `${planet.inclination.toFixed(2)}°`;
  } else {
    planetInclination.innerHTML = "N/A";
  }
  document.getElementById(
    "planet-axial-tilt"
  ).innerHTML = `${planet.axialTilt.toFixed(2)}°`;
  if (planet.avgTemp) {
    planetTemp.innerHTML = `${planet.avgTemp}°C`;
  } else {
    planetTemp.innerHTML = "N/A";
  }
  document.getElementById("planet-escape").innerHTML = `${(
    planet.escape / 1000
  ).toFixed(2)} km/s`;
}
async function getAllPlanets() {
  try {
    const response = await fetch(
      "https://solar-system-opendata-proxy.vercel.app/api/planets"
    );
    const fullData = await response.json();
    const data = fullData.bodies;
    console.log(data);

    const planetBorderColors = {
      mercure: "#eab308",
      venus: "#f97316",
      terre: "#3b82f6",
      mars: "#ef4444",
      jupiter: "#fb923c",
      saturne: "#facc15",
      uranus: "#06b6d4",
      neptune: "#2563eb",
    };
    const planetColors = {
      mercure: "#6b7280",
      venus: "#fb923c",
      terre: "#3b82f6",
      mars: "#ef4444",
      jupiter: "#fdba74",
      saturne: "#fde047",
      uranus: "#22d3ee",
      neptune: "#2563eb",
    };

    let box = "";
    for (let i = 0; i < data.length; i++) {
      const avgDistanceKm = (data[i].perihelion + data[i].aphelion) / 2;
      const distanceAU = (avgDistanceKm / 149597870).toFixed(2);
      box += `
        <div
              class="planet-card bg-slate-800/50 border border-slate-700 rounded-2xl p-4 transition-all cursor-pointer group"
              data-planet-id="${data[i].id}"
              style="--planet-color: ${planetBorderColors[data[i].id]}"
              onmouseover="this.style.borderColor='${
                planetBorderColors[data[i].id]
              }80'"
              onmouseout="this.style.borderColor='#334155'"
            >
              <div class="relative mb-3 h-24 flex items-center justify-center">
                <img
                  class="w-20 h-20 object-contain group-hover:scale-110 transition-transform"
                  src="${data[i].image}"
                  alt="${data[i].englishName}"
                />
              </div>
              <h4 class="font-semibold text-center text-sm">${
                data[i].englishName
              }</h4>
              <p class="text-xs text-slate-400 text-center">${distanceAU} AU</p>
            </div>
        `;
    }
    planetsGrid.innerHTML = box;

    const defaultPlanet = data.find((p) => p.id === "terre");
    showPlanetDetails(defaultPlanet);

    planetsGrid.addEventListener("click", function (e) {
      const card = e.target.closest(".planet-card");
      if (!card) return;

      const planetId = card.getAttribute("data-planet-id");
      const planet = data.find((p) => p.id === planetId);
      showPlanetDetails(planet);
    });

    let cartoona = "";
    for (let i = 0; i < data.length; i++) {
      const avgDistanceKm = (data[i].perihelion + data[i].aphelion) / 2;
      const distanceAU = (avgDistanceKm / 149597870).toFixed(2);
      const mass = (
        (data[i].mass.massValue * 10 ** data[i].mass.massExponent) /
        (defaultPlanet.mass.massValue * 10 ** defaultPlanet.mass.massExponent)
      ).toFixed(3);
      let orbitalPeriod = "";
      if (data[i].sideralOrbit >= 365) {
        orbitalPeriod = (data[i].sideralOrbit / 365).toFixed(1) + " years";
      } else {
        orbitalPeriod = Math.round(data[i].sideralOrbit) + " days";
      }
      cartoona += `
        <tr class="hover:bg-slate-800/30 transition-colors ${
          data[i].id === "terre" ? "bg-blue-500/5" : ""
        }">
                      <td
                        class="px-4 md:px-6 py-3 md:py-4 sticky left-0 bg-slate-800 z-10"
                      >
                        <div class="flex items-center space-x-2 md:space-x-3">
                          <div
                            class="w-6 h-6 md:w-8 md:h-8 rounded-full flex-shrink-0"
                            style="background-color: ${
                              planetColors[data[i].id]
                            }"
                          ></div>
                          <span
                            class="font-semibold text-sm md:text-base whitespace-nowrap"
                            >${data[i].englishName}</span
                          >
                        </div>
                      </td>
                      <td
                        class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap"
                      >
                        ${distanceAU}
                      </td>
                      <td
                        class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap"
                      >
                        ${Math.round(data[i].meanRadius * 2).toLocaleString(
                          "en-US"
                        )}
                      </td>
                      <td
                        class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap"
                      >
                        ${mass}
                      </td>
                      <td
                        class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap"
                      >
                        ${orbitalPeriod}
                      </td>
                      <td
                        class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap"
                      >
                        ${data[i].moons ? data[i].moons.length : "0"}
                      </td>
                      <td class="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap">
                        <span
                          class="px-2 py-1 rounded text-xs"
                          ${
                            data[i].type === "Ice Giant"
                              ? 'style = "background-color: #3b82f680; color: #60a5fa;"'
                              : ""
                          }
                          ${
                            data[i].type === "Gas Giant"
                              ? 'style = "background-color: #a855f780; color: #c084fc;"'
                              : ""
                          }
                          ${
                            data[i].type === "Terrestrial"
                              ? 'style = "background-color: #f9731680; color: #fb923c;"'
                              : ""
                          }
                          >${data[i].type}</span
                        >
                      </td>
                    </tr>
        `;
    }
    document.getElementById("planet-comparison-tbody").innerHTML = cartoona;

    hideLoadingText();
  } catch (error) {
    console.log(error);
  }
}
getAllPlanets();
