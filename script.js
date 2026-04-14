const map = L.map('map',{
  maxBounds:[[-90,-180],[90,180]],
  maxBoundsViscosity:1.0
}).setView([20,0],2);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
  noWrap:true
}).addTo(map);

const info=document.getElementById("info");
const search=document.getElementById("search");

// CLICK → LIVE DATA
map.on("click", async function(e) {
    let lat = e.latlng.lat;
    let lon = e.latlng.lng;

    try {
        let geoRes = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
        let geoData = await geoRes.json();

        let place = geoData.display_name || "Unknown location";
        let mainName = place.split(",")[0];

        let wikiRes = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(mainName)}`);
        let description = "No data found.";

        if (wikiRes.ok) {
            let wikiData = await wikiRes.json();
            description = wikiData.extract || description;
        }

        info.innerHTML = `
            <h3>${mainName}</h3>
            <p>${place}</p>
            <hr>
            <p>${description}</p>
        `;

    } catch {
        info.innerHTML = "Error fetching data.";
    }
});

// SEARCH
search.addEventListener("keypress", async function(e){
 if(e.key==="Enter"){
  let res=await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${search.value}`);
  let data=await res.json();

  if(data.length){
    map.setView([data[0].lat,data[0].lon],6);
  }
 }
});
