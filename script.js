// ==========================================
// 1. ระบบตัวนับวันคบกันอัตโนมัติ (เปลี่ยนวันที่ตรงนี้)
// ==========================================
const anniversaryDate = new Date("2026-01-01T00:00:00"); 

function calculateAnniversary() {
    const now = new Date();
    const diffInMs = now - anniversaryDate;

    const days = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diffInMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diffInMs % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diffInMs % (1000 * 60)) / 1000);

    document.getElementById("days").innerText = days;
    document.getElementById("hours").innerText = hours;
    document.getElementById("minutes").innerText = minutes;
    document.getElementById("seconds").innerText = seconds;
}
setInterval(calculateAnniversary, 1000);
calculateAnniversary();


// ==========================================
// 2. ฟังก์ชันสลับหมวดหมู่ (Tabs Switching)
// ==========================================
function openTab(evt, tabName) {
    const tabContents = document.getElementsByClassName("tab-content");
    for (let i = 0; i < tabContents.length; i++) {
        tabContents[i].classList.remove("active");
    }

    const tabBtns = document.getElementsByClassName("tab-btn");
    for (let i = 0; i < tabBtns.length; i++) {
        tabBtns[i].classList.remove("active");
    }

    document.getElementById(tabName).classList.add("active");
    evt.currentTarget.classList.add("active");
}


// ==========================================
// 3. ระบบกล่องแจ้งเตือนพาสเทลเทียมแทน Alert / Confirm
// ==========================================
let confirmCallback = null; // เก็บคำสั่งไว้ทำต่อถ้าผู้ใช้กดตกลง

function showCustomAlert(message, icon = "🌸") {
    document.getElementById("alert-icon").innerText = icon;
    document.getElementById("alert-message").innerText = message;
    
    const footerButtons = document.getElementById("alert-footer-buttons");
    footerButtons.innerHTML = `<button class="modal-btn save-btn" onclick="closeCustomAlert()">ตกลง 💗</button>`;
    
    document.getElementById("alert-modal").classList.add("open");
}

function showCustomConfirm(message, icon, callback) {
    document.getElementById("alert-icon").innerText = icon;
    document.getElementById("alert-message").innerText = message;
    confirmCallback = callback;
    
    const footerButtons = document.getElementById("alert-footer-buttons");
    footerButtons.innerHTML = `
        <button class="modal-btn cancel-btn" onclick="closeCustomAlert()">ยกเลิก</button>
        <button class="modal-btn save-btn" style="background-color: #ff4757;" onclick="handleCustomConfirmTrue()">ตกลง</button>
    `;
    
    document.getElementById("alert-modal").classList.add("open");
}

function closeCustomAlert() {
    document.getElementById("alert-modal").classList.remove("open");
    confirmCallback = null;
}

function handleCustomConfirmTrue() {
    if (confirmCallback) confirmCallback();
    closeCustomAlert();
}


// ==========================================
// 4. ระบบจัดการกล่องป๊อปอัปกรอกข้อมูล (Custom Modal Control)
// ==========================================
const loveModal = document.getElementById("love-modal");
let currentModalType = ""; 
let tempImageData = ""; 

function openModal(type) {
    currentModalType = type;
    tempImageData = ""; 
    
    document.getElementById("input-timeline-date").value = "";
    document.getElementById("input-timeline-story").value = "";
    document.getElementById("input-gallery-caption").value = "";
    document.getElementById("input-map-province").value = "";
    document.getElementById("input-map-name").value = "";
    document.getElementById("input-map-desc").value = "";
    document.getElementById("file-status-gallery").innerText = "ยังไม่ได้เลือกรูปภาพ";
    document.getElementById("file-status-map").innerText = "ยังไม่ได้เลือกรูปภาพ";
    
    const modalTitle = document.getElementById("modal-title");
    if(type === 'timeline') modalTitle.innerText = "📖 บันทึกไทม์ไลน์ใหม่";
    if(type === 'gallery') modalTitle.innerText = "📸 เพิ่มรูปคู่ในอัลบั้ม";
    if(type === 'map') modalTitle.innerText = "📍 ปักหมุดแผนที่ความทรงจำ";

    document.querySelectorAll(".modal-form-group").forEach(el => el.classList.remove("active"));
    document.getElementById(`form-${type}`).classList.add("active");

    loveModal.classList.add("open");
}

function closeModal() {
    loveModal.classList.remove("open");
}

loveModal.addEventListener("click", function(e) {
    if(e.target === loveModal) closeModal();
});

function triggerFileInput() {
    document.getElementById("hidden-file-input").click();
}

document.getElementById("hidden-file-input").addEventListener("change", function() {
    const file = this.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
            tempImageData = e.target.result;
            if(currentModalType === 'gallery') {
                document.getElementById("file-status-gallery").innerText = `✅ เลือกสำเร็จ: ${file.name}`;
            } else if (currentModalType === 'map') {
                document.getElementById("file-status-map").innerText = `✅ เลือกสำเร็จ: ${file.name}`;
            }
        };
        reader.readAsDataURL(file);
    }
    this.value = ""; 
});


// ==========================================
// 5. ระบบบันทึกข้อมูลและแสดงผล (LocalStorage)
// ==========================================
document.addEventListener("DOMContentLoaded", function() {
    loadSavedTimeline();
    loadSavedGallery();
    loadSavedMap();
});

function handleModalSave() {
    const timestamp = Date.now();

    if (currentModalType === 'timeline') {
        const dateVal = document.getElementById("input-timeline-date").value.trim();
        const storyVal = document.getElementById("input-timeline-story").value.trim();

        if(!dateVal || !storyVal) { showCustomAlert("กรอกข้อมูลให้ครบก่อนน้าตัวเอง 🥺", "✍️"); return; }

        const newStory = { id: timestamp, date: dateVal, story: storyVal };
        let savedStories = JSON.parse(localStorage.getItem("timelineItems")) || [];
        savedStories.unshift(newStory);
        localStorage.setItem("timelineItems", JSON.stringify(savedStories));
        refreshTimelineUI();

    } else if (currentModalType === 'gallery') {
        const captionVal = document.getElementById("input-gallery-caption").value.trim();

        if(!tempImageData) { showCustomAlert("ลืมเลือกรูปภาพคู่ของเราหรือเปล่าเอ่ย? 📸", "📸"); return; }

        const newPhoto = { id: timestamp, src: tempImageData, caption: captionVal || "ความทรงจำดีๆ ของเรา ❤️" };
        let savedPhotos = JSON.parse(localStorage.getItem("galleryItems")) || [];
        savedPhotos.unshift(newPhoto);
        localStorage.setItem("galleryItems", JSON.stringify(savedPhotos));
        displayNewPhoto(newPhoto);

    } else if (currentModalType === 'map') {
        const provinceVal = document.getElementById("input-map-province").value.trim();
        const nameVal = document.getElementById("input-map-name").value.trim();
        const descVal = document.getElementById("input-map-desc").value.trim();

        if(!tempImageData || !provinceVal || !nameVal) { showCustomAlert("กรอกข้อมูลสถานที่และเลือกรูปภาพให้ครบก่อนน้า 📍", "📍"); return; }

        const newPlace = {
            id: timestamp,
            province: provinceVal,
            placeName: nameVal,
            description: descVal || "มีความสุขมากๆ ที่ได้ไปด้วยกัน",
            src: tempImageData
        };
        let savedPlaces = JSON.parse(localStorage.getItem("mapItems")) || [];
        savedPlaces.unshift(newPlace);
        localStorage.setItem("mapItems", JSON.stringify(savedPlaces));
        displayNewPlace(newPlace);
    }

    closeModal();
}

function displayNewTimeline(storyItem, index) {
    const timelineContainer = document.getElementById("timeline-container");
    const newItem = document.createElement("div");
    newItem.classList.add("timeline-item");
    newItem.setAttribute("data-id", storyItem.id);

    if (index % 2 === 0) { newItem.classList.add("left"); } 
    else { newItem.classList.add("right"); }

    newItem.innerHTML = `
        <div class="timeline-content">
            <button class="delete-btn" onclick="deleteItem('${storyItem.id}', 'timeline')">🗑️</button>
            <h3>${storyItem.date}</h3>
            <p>${storyItem.story}</p>
        </div>
    `;
    timelineContainer.appendChild(newItem);
}

function displayNewPhoto(photo) {
    const galleryContainer = document.getElementById("gallery-container");
    const newPhotoCard = document.createElement("div");
    newPhotoCard.classList.add("photo-card");
    newPhotoCard.setAttribute("data-id", photo.id);
    newPhotoCard.innerHTML = `
        <button class="delete-btn" onclick="deleteItem('${photo.id}', 'gallery')">🗑️</button>
        <img src="${photo.src}" alt="รูปคู่ใหม่">
        <p class="photo-caption">${photo.caption}</p>
    `;
    galleryContainer.insertBefore(newPhotoCard, galleryContainer.firstChild);
}

function displayNewPlace(place) {
    const mapContainer = document.getElementById("map-container");
    const newMapCard = document.createElement("div");
    newMapCard.classList.add("map-card");
    newMapCard.setAttribute("data-id", place.id);
    newMapCard.innerHTML = `
        <button class="delete-btn" onclick="deleteItem('${place.id}', 'map')">🗑️</button>
        <div class="map-badge">${place.province}</div>
        <img src="${place.src}" alt="สถานที่ใหม่">
        <div class="map-card-detail">
            <h3>${place.placeName}</h3>
            <p>${place.description}</p>
        </div>
    `;
    mapContainer.insertBefore(newMapCard, mapContainer.firstChild);
}

function deleteItem(id, type) {
    showCustomConfirm("ตัวเองแน่ใจนะว่าจะลบความทรงจำส่วนนี้? 🥺", "🗑️", function() {
        if (type === 'timeline') {
            let savedStories = JSON.parse(localStorage.getItem("timelineItems")) || [];
            savedStories = savedStories.filter(story => story.id.toString() !== id.toString());
            localStorage.setItem("timelineItems", JSON.stringify(savedStories));
            refreshTimelineUI();

        } else if (type === 'gallery') {
            let savedPhotos = JSON.parse(localStorage.getItem("galleryItems")) || [];
            savedPhotos = savedPhotos.filter(photo => photo.id.toString() !== id.toString());
            localStorage.setItem("galleryItems", JSON.stringify(savedPhotos));
            const element = document.querySelector(`.photo-card[data-id="${id}"]`);
            if (element) element.remove();

        } else if (type === 'map') {
            let savedPlaces = JSON.parse(localStorage.getItem("mapItems")) || [];
            savedPlaces = savedPlaces.filter(place => place.id.toString() !== id.toString());
            localStorage.setItem("mapItems", JSON.stringify(savedPlaces));
            const element = document.querySelector(`.map-card[data-id="${id}"]`);
            if (element) element.remove();
        }
    });
}

function refreshTimelineUI() {
    const timelineContainer = document.getElementById("timeline-container");
    timelineContainer.innerHTML = ""; 
    loadSavedTimeline();
}

function loadSavedTimeline() {
    const savedStories = JSON.parse(localStorage.getItem("timelineItems")) || [];
    savedStories.forEach((story, index) => { displayNewTimeline(story, index); });
}

function loadSavedGallery() {
    const savedPhotos = JSON.parse(localStorage.getItem("galleryItems")) || [];
    savedPhotos.reverse().forEach(photo => displayNewPhoto(photo));
}

function loadSavedMap() {
    const savedPlaces = JSON.parse(localStorage.getItem("mapItems")) || [];
    savedPlaces.reverse().forEach(place => displayNewPlace(place));
}


// ==========================================
// 6. ระบบลากย้ายตำแหน่งเครื่องเล่นเพลง (Drag & Drop)
// ==========================================
const dragElement = document.getElementById("draggable-music");
const dragHeader = document.getElementById("draggable-header");

let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;

dragHeader.onmousedown = dragStart;
dragHeader.ontouchstart = dragStart;

function dragStart(e) {
    e = e || window.event;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    pos3 = clientX;
    pos4 = clientY;

    document.onmousemove = elementDrag;
    document.ontouchmove = elementDrag;

    document.onmouseup = closeDragElement;
    document.ontouchend = closeDragElement;
}

function elementDrag(e) {
    e = e || window.event;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    pos1 = pos3 - clientX;
    pos2 = pos4 - clientY;
    pos3 = clientX;
    pos4 = clientY;

    let newTop = dragElement.offsetTop - pos2;
    let newLeft = dragElement.offsetLeft - pos1;

    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    const elementWidth = dragElement.offsetWidth;
    const elementHeight = dragElement.offsetHeight;

    if (newLeft < 0) newLeft = 0;
    if (newTop < 0) newTop = 0;
    if (newLeft + elementWidth > windowWidth) newLeft = windowWidth - elementWidth;
    if (newTop + elementHeight > windowHeight) newTop = windowHeight - elementHeight;

    dragElement.style.top = newTop + "px";
    dragElement.style.left = newLeft + "px";
    dragElement.style.bottom = "auto";
    dragElement.style.right = "auto";
}

function closeDragElement() {
    document.onmouseup = null;
    document.onmousemove = null;
    document.ontouchend = null;
    document.ontouchmove = null;
}