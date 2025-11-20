// 1. 서울시 공공자전거 API 호출
const apiKey = "57614d767a4d4a3036354444516c4d";
const apiUrl = `http://openapi.seoul.go.kr:8088/${apiKey}/json/bikeList/1/1000/`;

// 초기 실행
loadBikeData();

async function loadBikeData() {
  try {
    const response = await fetch(apiUrl);
    const data = await response.json();

    const stations = data.rentBikeStatus.row;

    console.log("받아온 데이터:", stations);

    initMap(stations);
  } catch (error) {
    console.error("데이터 불러오기 오류:", error);
  }
}

// 2. 카카오 지도 생성 + 마커 표시
function initMap(stations) {
  const mapContainer = document.getElementById("map");

  const map = new kakao.maps.Map(mapContainer, {
    center: new kakao.maps.LatLng(37.5665, 126.978), // 서울 중심
    level: 6,
  });

  // 마커 클러스터러
  const clusterer = new kakao.maps.MarkerClusterer({
    map: map,
    averageCenter: true,
    minLevel: 5,
  });

  const markers = [];

  stations.forEach((station) => {
    const lat = station.stationLatitude;
    const lng = station.stationLongitude;
    const name = station.stationName;
    const rack = station.rackTotCnt;
    const avail = station.parkingBikeTotCnt;

    // 조건에 따라 마커 색상 변경
    let markerImgUrl = "";

    if (avail === "0") {
      markerImgUrl =
        "http://t1.daumcdn.net/localimg/localimages/07/mapapidoc/marker_red.png";
    } else if (parseInt(avail) >= 5) {
      markerImgUrl =
        "http://t1.daumcdn.net/localimg/localimages/07/mapapidoc/marker_green.png";
    } else {
      markerImgUrl =
        "http://t1.daumcdn.net/localimg/localimages/07/mapapidoc/marker_blue.png";
    }

    const markerImage = new kakao.maps.MarkerImage(
      markerImgUrl,
      new kakao.maps.Size(40, 50)
    );

    const marker = new kakao.maps.Marker({
      position: new kakao.maps.LatLng(lat, lng),
      image: markerImage,
    });

    // 인포윈도우
    const info = new kakao.maps.InfoWindow({
      content: `
        <div style="padding:10px;font-size:14px;">
          <strong>${name}</strong><br/>
          거치대 수: ${rack}<br/>
          이용 가능 자전거: <strong>${avail}</strong>
        </div>
      `,
    });

    // 마커 클릭 이벤트
    kakao.maps.event.addListener(marker, "click", () => {
      info.open(map, marker);
    });

    markers.push(marker);
  });

  // 클러스터러에 마커 추가
  clusterer.addMarkers(markers);
}
