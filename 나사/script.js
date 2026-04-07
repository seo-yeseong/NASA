// 제공받은 NASA API 키 적용
const API_KEY = '0EjPutkXJNPTE2h3wApc7pTgcx8rh6hnis1ox36H'; 

// 페이지가 로드될 때 실행되는 초기 설정
document.addEventListener('DOMContentLoaded', () => {
    // 오늘 날짜를 YYYY-MM-DD 형식으로 가져오기
    const today = new Date().toISOString().split('T')[0];
    
    // 날짜 선택기(Input)의 기본값을 오늘로 설정
    const dateInput = document.getElementById('apod-date');
    dateInput.value = today;
    
    // 초기 데이터 로딩 (오늘 날짜 기준)
    fetchAPOD(today);
    fetchAsteroids(today);

    // 날짜 선택 시 해당 날짜의 우주 사진을 새로 불러옴
    dateInput.addEventListener('change', (e) => {
        fetchAPOD(e.target.value);
        // 소행성 데이터도 해당 날짜 기준으로 갱신하고 싶다면 아래 주석 해제
        // fetchAsteroids(e.target.value); 
    });
});

/**
 * 탭 전환 함수
 * @param {string} tabId - 보여줄 탭의 ID (apod-tab 또는 neo-tab)
 */
function openTab(tabId) {
    const contents = document.querySelectorAll('.tab-content');
    const buttons = document.querySelectorAll('.tab-btn');

    // 모든 컨텐츠 숨기기 및 버튼 활성화 해제
    contents.forEach(content => content.classList.remove('active'));
    buttons.forEach(btn => btn.classList.remove('active'));

    // 선택한 탭 활성화
    document.getElementById(tabId).classList.add('active');
    event.currentTarget.classList.add('active');
}

/**
 * 탭 1: NASA APOD API 호출 및 화면 표시
 */
async function fetchAPOD(date) {
    const container = document.getElementById('apod-container');
    container.innerHTML = "<div class='loading'>우주의 신비를 불러오는 중...</div>";

    try {
        const response = await fetch(`https://api.nasa.gov/planetary/apod?api_key=${API_KEY}&date=${date}`);
        
        if (!response.ok) throw new Error('데이터를 가져오지 못했습니다.');
        
        const data = await response.json();

        container.innerHTML = `
            <div class="apod-card">
                <h2>${data.title}</h2>
                <p class="date-info">${data.date}</p>
                ${data.media_type === 'image' 
                    ? `<img src="${data.url}" alt="${data.title}" style="max-width:100%; border-radius:10px;">` 
                    : `<iframe src="${data.url}" frameborder="0" allowfullscreen></iframe>`}
                <div class="description">
                    <p>${data.explanation}</p>
                </div>
                <a href="${data.hdurl || data.url}" target="_blank" class="hd-btn">🔗 HD 원본 크게보기</a>
            </div>
        `;
    } catch (error) {
        container.innerHTML = `<p class="error">오류 발생: ${error.message}</p>`;
    }
}

/**
 * 탭 2: NASA NeoWs API 호출 및 소행성 목록 표시
 */
async function fetchAsteroids(date) {
    const listContainer = document.getElementById('neo-list');
    listContainer.innerHTML = "<div class='loading'>지구 근처 소행성을 탐색 중...</div>";
    
    try {
        // 특정 날짜(start_date)의 소행성 데이터 요청
        const response = await fetch(`https://api.nasa.gov/neo/rest/v1/feed?start_date=${date}&end_date=${date}&api_key=${API_KEY}`);
        
        if (!response.ok) throw new Error('소행성 데이터를 가져오지 못했습니다.');
        
        const data = await response.json();
        const asteroids = data.near_earth_objects[date];
        
        listContainer.innerHTML = ''; // 로딩 메시지 삭제

        if (!asteroids || asteroids.length === 0) {
            listContainer.innerHTML = "<p>해당 날짜에 발견된 근접 소행성이 없습니다.</p>";
            return;
        }

        asteroids.forEach(neo => {
            const isHazardous = neo.is_potentially_hazardous_asteroid;
            const card = document.createElement('div');
            
            // 위험 소행성일 경우 hazardous 클래스 추가 (CSS에서 빨간색 강조)
            card.className = `neo-card ${isHazardous ? 'hazardous' : ''}`;

            // 소행성 정보 템플릿 (이름, 크기, 거리, 속도)
            card.innerHTML = `
                <div class="neo-info">
                    <h3>${neo.name} ${isHazardous ? '<span class="hazardous-tag">⚠️ 위험 소행성</span>' : ''}</h3>
                    <ul>
                        <li><strong>최대 추정 크기:</strong> ${neo.estimated_diameter.meters.estimated_diameter_max.toFixed(2)} m</li>
                        <li><strong>지구와의 거리:</strong> ${Math.round(neo.close_approach_data[0].miss_distance.kilometers).toLocaleString()} km</li>
                        <li><strong>이동 속도:</strong> ${Math.round(neo.close_approach_data[0].relative_velocity.kilometers_per_hour).toLocaleString()} km/h</li>
                    </ul>
                </div>
            `;
            listContainer.appendChild(card);
        });
    } catch (error) {
        listContainer.innerHTML = `<p class="error">소행성 정보를 불러올 수 없습니다: ${error.message}</p>`;
    }
}