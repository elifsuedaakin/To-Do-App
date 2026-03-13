/* ═══════════════════════════════════════════════════════════════
   localStorage YARDIMCI FONKSİYONLARI
═══════════════════════════════════════════════════════════════ */
//Bu fonksiyonun amacı :tüm görevleri tarayıcının localstroge'ına kaydetmek
function saveTasksToStorage() {
	const tasks = []; //Tüm görevleri JSON olarak kaydetmek için önce bir dizi (tasks) oluşturulur.

	// Ana listeden
	for (const li of document.querySelectorAll("#task-list .task-item")) {
		//#task-list .task-item selector’ü ile ana görev listesinde bulunan tüm <li> elementleri seçilir.
		tasks.push(readTaskData(li));
		//<li> elementi (görev kartı) alır ve tüm bilgileri bir obje olarak döndürür: id, text, completed, favorite, dueDate, note, reminder, vb.
	} //Bu objeler tasks dizisine eklenir.
	// Planlanan görünümündekiler
	for (const li of document.querySelectorAll(".planlanan-section .task-item")) {
		//planlanan-section içindeki görevler de aynı şekilde alınır.
		tasks.push(readTaskData(li));
	}
	// Tamamlanan görünümündekiler
	for (const li of document.querySelectorAll(
		"#tamamlanan-view .task-list .task-item",
	)) {
		//Her görev objesi aynı yapıda (id, text, completed, vb.).
		tasks.push(readTaskData(li));
	}

	localStorage.setItem("todo-tasks", JSON.stringify(tasks)); //tasks dizisi JSON string’e çevrilir (JSON.stringify).
} //localStorage’a "todo-tasks" anahtarı ile kaydedilir.localStroge sadece string saklayabilir bu yüzden jsona çeviriyoruz

function readTaskData(li) {
	//fonksiyonun amacı Bir <li> elementini (yani görev kartını) JavaScript objesi hâline dönüştürmek.
	return {
		id: li.dataset.id, //<li> elementinin data-id attribute'nı alır. Her görevin benzersiz kimliği
		text: li.querySelector(".task-text").textContent, //görevin metnini alır
		completed: li.querySelector(".task-checkbox").classList.contains("checked"), //görevin tamamlanıp tamamlanmadığını checkbox sınıfına bakarak(true/false) döner
		favorite: li.dataset.favorite === "true", //Görev favori mi? data-favorite değerini boolean’a çevirir.
		dueDate: li.dataset.dueDate || null, //<li> elementinin data-due-date attrubute'ını alır.Eğer görev için son tarih atamışsa bu değeri kullanır.son tarih yoksa null doner
		createdDate: li.dataset.createdDate || new Date().toISOString(), //<li> elementinin data-created-date attrubute'ını alır.Eğer daha önce bir tarih yoksa (undefined), new Date().toISOString() ile şimdiki zamanı ISO formatında kaydeder.
		note: li.dataset.note || "", //göreve eklenmiş kısa not veya açıklama . Eğer yoksa boş string ("") döner.
		reminder: li.dataset.reminder || "", //göreve atanmış hatırlatma zamanı,Eğer hatırlatma yoksa boş string ("") döner.
		//Amaç: Hatırlatıcıyı saklamak ve gerekiyorsa setTimeout veya Notification API ile göstermek.
	};
}

function loadTasksFromStorage() {
	//fonksiyonun amacı:Daha önce localStorage’a kaydedilmiş görevleri sayfa açıldığında DOM’a geri yüklemek.
	const raw = localStorage.getItem("todo-tasks"); //localStrogedeki görevleri al, "todo-tasks" anahtarındaki JSON stringi alır.
	if (!raw) return; //Eğer hiç veri yoksa fonksiyonu durdurur (return).
	try {
		const tasks = JSON.parse(raw); //JSON stringi parse ederek dizi hâline getirir.
		for (const task of tasks) {
			// her eleman bir görev objesidir(id, text, completed, favorite…)
			const li = createTaskElement(task.text, task); //objeyi kullanarak yeni <li> elementi oluşturur.
			document.getElementById("task-list").appendChild(li); //Sonra #task-list içine ekler.
		}
	} catch {
		//eğer JSON parse sırasında bir hata olursa (bozuk veri vs.)localStorage’daki "todo-tasks" silinir. böylece sayfa bozulmaz
		localStorage.removeItem("todo-tasks");
	}
}

/* ═══════════════════════════════════════
   GÖREV EKLEME ALANI AKTİVASYONU
═══════════════════════════════════════ */
const addTaskContainer = document.querySelector(".add-task-container"); //HTML’deki görev ekleme kutusunu seçiyoruz.

addTaskContainer.addEventListener("click", () => {
	//kullanıcı görev ekleme alanına tıkladığında fonksiyon çalışacak.
	if (!addTaskContainer.classList.contains("active")) {
		//add-task-container elementinde “active” sınıfı var mı?
		addTaskContainer.classList.add("active"); //elemente "active" sınıfı ekleniyor.Görev Ekleme kutusuna tıkladığında kutuyu aktif hale getiriyor ve stilini değiştiriyor
	}
});

/* ═══════════════════════════════════════
   SOL SIDEBAR TOGGLE
═══════════════════════════════════════ */
const menuToggle = document.getElementById("menu-toggle"); //sidebar açma/kapama butonu
const contentMenuToggle = document.getElementById("content-menu-toggle"); //İçerik alanında sidebar toggle yapan başka bir buton
const body = document.body; //Tüm sayfanın <body> elementine erişim

function toggleSidebar() {
	body.classList.toggle("sidebar-closed"); //Eğer body üzerinde sidebar-closed sınıfı yoksa ekler → sidebar kapanır,Eğer sınıf varsa kaldırır → sidebar açılır
}
//Bu iki buton tıklandığında toggleSidebar fonksiyonu çalışır.
menuToggle.addEventListener("click", toggleSidebar);
contentMenuToggle.addEventListener("click", toggleSidebar);

/* ═══════════════════════════════════════
   GÖRÜNÜM YÖNETİMİ
═══════════════════════════════════════ */
//menuGunum, menuOnemli, menuPlanlanan, menuTamamlanan: Sol menüdeki görünüm butonları
const menuGunum = document.getElementById("menu-gunum");
const menuOnemli = document.getElementById("menu-onemli");
const menuPlanlanan = document.getElementById("menu-planlanan");
const menuTamamlanan = document.getElementById("menu-tamamlanan");

const pageTitle = document.querySelector(".content-header h2"); //pageTitle: Sayfa üstündeki başlık <h2>
let currentView = "gunum"; //Şu an hangi görünüm aktif, başlangıç "gunum"

const gunumView = document.getElementById("gunum-view");
const planlananView = document.getElementById("planlanan-view");
const tamamlananView = document.getElementById("tamamlanan-view");
const tamamlananList = document.querySelector("#tamamlanan-view .task-list"); //“Tamamlanan” görevleri içeren <ul>
const addTaskWrapper = document.querySelector(".add-task-container"); //“Görev ekleme alanı”

menuGunum.classList.add("active"); //Başlangıçta “Günüm” menüsü aktif olarak işaretleniyor

function renderTasks() {
	flattenPlanlananView(); //Planlanan ve tamamlanan görevleri ana listeye geri taşır
	flattenTamamlananView();
	const tasks = document.querySelectorAll(".task-item"); //Tüm görevler task-item class’ı ile seçilir
	for (const task of tasks) {
		const isFavorite = task.dataset.favorite === "true";
		if (currentView === "onemli" && !isFavorite) {
			//Eğer “Önemli” görünümü aktifse ve görev favori değilse → gizle (display: none)
			task.style.display = "none";
		} else {
			task.style.display = "flex"; //Diğer durumlarda görünür (display: flex)
		}
	}
}

function setView(view, title, element) {
	//bu fonksiyon hangi görünümün aktif olacağını kontrol eder
	if (currentView === view && view !== "onemli" && currentView !== "gunum")
		//Eğer aynı view zaten aktifse ve “Günüm” veya “Önemli” değilse → return
		return;

	currentView = view; //currentView güncellenir, sayfa başlığı değiştirilir
	pageTitle.textContent = title;

	for (const li of document.querySelectorAll(".menu li")) {
		li.classList.remove("active"); //Menüdeki tüm itemlardan active kaldırılır,
	}
	element.classList.add("active"); // tıklanan menüye eklenir
	//Tüm view container’ları gizlenir (display: none),addTaskWrapper görünür (display: block)
	gunumView.style.display = "none";
	planlananView.style.display = "none";
	tamamlananView.style.display = "none";
	addTaskWrapper.style.display = "block";
	//Yeni view türüne göre doğru container gösterilir:
	if (view === "gunum" || view === "onemli") {
		gunumView.style.display = "block";
		renderTasks();
	} else if (view === "planlanan") {
		planlananView.style.display = "block";
		updatePlanlananView();
	} else if (view === "tamamlanan") {
		tamamlananView.style.display = "block";
		updateTamamlananView();
	}
}

menuGunum.addEventListener("click", () => setView("gunum", "Günüm", menuGunum));
menuOnemli.addEventListener("click", () =>
	setView("onemli", "Önemli", menuOnemli),
);
menuPlanlanan.addEventListener("click", () =>
	setView("planlanan", "Planlanan", menuPlanlanan),
);
menuTamamlanan.addEventListener("click", () =>
	setView("tamamlanan", "Tamamlanan", menuTamamlanan),
);
//setView ile aktif view güncellenir, başlık değişir ve container’lar gösterilir/gizlenir

/* ═══════════════════════════════════════
   PLANLANAN VIEW
═══════════════════════════════════════ */
function getTaskCategory(dueDate) {
	//Görev kategorilerini belirleme fonksiyonu
	if (!dueDate) return "sonra"; //Eğer dueDate yok → "sonra" kategorisi

	const now = new Date();
	const taskDate = new Date(dueDate);
	now.setHours(0, 0, 0, 0);
	taskDate.setHours(0, 0, 0, 0);

	if (taskDate.getTime() === now.getTime()) return "bugun"; //Bugünle karşılaştır → "bugun"

	const tomorrow = new Date(now);
	tomorrow.setDate(now.getDate() + 1);
	if (taskDate.getTime() === tomorrow.getTime()) return "yarin"; //Yarınla karşılaştır → "yarin"

	const nextWeek = new Date(now);
	nextWeek.setDate(now.getDate() + 7);
	if (taskDate > tomorrow && taskDate <= nextWeek) return "gelecek-hafta"; //Bugün ve yarından sonraki 7 gün içindeyse → "gelecek-hafta"

	return "sonra";
}

function updatePlanlananView() {
	// Önce tamamlanan ve planlanan görünümlerini ana listeye taşı
	flattenTamamlananView();
	flattenPlanlananView();

	// Görevleri kategorilere dağıt
	const allTasks = [...document.querySelectorAll("#task-list .task-item")];
	for (const task of allTasks) {
		const category = getTaskCategory(task.dataset.dueDate || null); //her görevin dueDate’ine bakıp doğru kategorinin listesine (planlanan-list-bugun, planlanan-list-yarin vb.) ekler
		const targetList = document.getElementById(`planlanan-list-${category}`);
		if (targetList) targetList.appendChild(task);
	}
	/*Boş: collapsed class eklenir → görünmez veya daraltılır
      Dolu: collapsed class kaldırılır → görünür*/

	// Her section: içerik varsa aç, yoksa kapat
	for (const section of document.querySelectorAll(".planlanan-section")) {
		const header = section.querySelector(".planlanan-header");
		const list = section.querySelector(".task-list");
		header.classList.remove("disabled");

		if (list.children.length === 0) {
			list.classList.add("collapsed");
			header.classList.add("collapsed");
		} else {
			list.classList.remove("collapsed");
			header.classList.remove("collapsed");
		}
	}
}
//Görevleri ana listeye taşıma
function flattenPlanlananView() {
	const mainTaskList = document.getElementById("task-list");
	for (const task of document.querySelectorAll(
		".planlanan-section .task-item",
	)) {
		mainTaskList.appendChild(task);
	}
}

function flattenTamamlananView() {
	//Amaç : Görevleri tekrar ana listeye taşımak
	const mainTaskList = document.getElementById("task-list"); //Kategorilere yeniden dağıtmadan önce tüm görevler merkezi listede olmalı Böylece, eski kategorilerden taşınan görevler karışmaz
	for (const task of [...tamamlananList.children]) {
		mainTaskList.appendChild(task);
	}
}

function updateTamamlananView() {
	//Her görevi kontrol eder, tamamlandıysa (checked sınıfı var) → tamamlanan listeye taşır.Böylece tamamlanan görevler ayrı görünümde toplanır.
	flattenPlanlananView();
	const tasks = document.querySelectorAll(".task-item");
	for (const task of tasks) {
		if (task.querySelector(".task-checkbox").classList.contains("checked")) {
			tamamlananList.appendChild(task);
		}
	}
}

/* ═══════════════════════════════════════
   GÖREV EKLEME
═══════════════════════════════════════ */
const taskInput = document.querySelector(".task-input-row input"); //kullanıcının yazdığı görev metnini ve
const addTaskBtn = document.querySelector(".add-btn"); //ekle butonunu seçiyoruz

function createTaskElement(text, savedData = null) {
	//Bu fonksiyon yeni bir görev öğesi oluşturuyor ve hem DOM’a eklenmeye hem de veri saklamaya hazır hale getiriyor.
	const dueDate = savedData //Eğer daha önce kaydedilmiş görev varsa onun tarihini alır, yoksa seçilmiş tarih (selectedDueDate) kullanılır.
		? savedData.dueDate
			? new Date(savedData.dueDate)
			: null
		: selectedDueDate;
	const createdDate = savedData ? new Date(savedData.createdDate) : new Date(); //Görev oluşturulma zamanı.
	const taskId =
		savedData?.id ||
		`task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`; //Her göreve benzersiz bir ID verilir.

	const formattedCreated = createdDate.toLocaleDateString("tr-TR", {
		day: "numeric",
		month: "long",
	});
	//dataset kullanımı ile görevle ilgili tüm veriler saklanır:
	const li = document.createElement("li");
	li.className = "task-item";
	li.dataset.id = taskId;
	li.dataset.createdDate = createdDate.toISOString();
	li.dataset.note = savedData?.note || "";
	li.dataset.reminder = savedData?.reminder || "";
	li.dataset.favorite = savedData?.favorite ? "true" : "false";

	if (dueDate) li.dataset.dueDate = dueDate.toISOString();
	//Bu bilgiler localStorage ve diğer view’lerde kullanılır.
	const formattedDate = dueDate
		? dueDate.toLocaleDateString("tr-TR", { day: "numeric", month: "long" })
		: "";
	//görev içeriği;
	li.innerHTML = `
		<div class="task-checkbox${savedData?.completed ? " checked" : ""}">
			<i class="fa-solid fa-check" style="display:${savedData?.completed ? "block" : "none"};"></i>
		</div>
		<span class="task-text${savedData?.completed ? " completed" : ""}">${text}</span>
		<span class="task-date created-date">${formattedCreated}</span>
		<span class="task-date due-date">${dueDate ? `<i class="fa-regular fa-calendar"></i> ${formattedDate}` : "-"}</span>
		<button class="favorite-btn">
			<i class="${savedData?.favorite ? "fa-solid" : "fa-regular"} fa-star"></i>
		</button>
	`; //Görev metni, oluşturulma ve bitiş tarihi, tamamlandı durumu, favori durumu HTML içinde görsel olarak hazırlanır.

	const checkbox = li.querySelector(".task-checkbox");
	const checkIcon = checkbox.querySelector("i");
	const taskText = li.querySelector(".task-text");

	checkbox.addEventListener("click", (e) => {
		e.stopPropagation();
		const isChecked = checkbox.classList.toggle("checked");
		taskText.classList.toggle("completed");
		checkIcon.style.display = isChecked ? "block" : "none";
		if (selectedTask === li) syncDetailSidebarCheckbox();
		if (isChecked) triggerSakuraAnimation();
		saveTasksToStorage();
	});

	const favBtn = li.querySelector(".favorite-btn");
	const favIcon = favBtn.querySelector("i");

	favBtn.addEventListener("click", (e) => {
		e.stopPropagation();
		const isFav = li.dataset.favorite === "true";
		li.dataset.favorite = isFav ? "false" : "true";
		favIcon.classList.toggle("fa-solid");
		favIcon.classList.toggle("fa-regular");
		if (selectedTask === li) syncDetailSidebarFav();
		if (currentView === "onemli" && li.dataset.favorite !== "true")
			//Eğer “Önemli” görünümündeysek ve görev artık favori değilse görünüm güncellenir
			renderTasks();
		saveTasksToStorage(); //LocalStorage kaydedilir
	});

	li.addEventListener("click", () => openDetailSidebar(li));

	if (li.dataset.reminder) scheduleReminder(li);

	return li;
}

function addTask() {
	//Kullanıcı “Ekle” butonuna bastığında veya Enter tuşuna bastığında çalışır.
	const text = taskInput.value.trim();
	if (!text) return;
	//Yeni görev oluşturulur ve ana listeye eklenir.
	const taskElement = createTaskElement(text);
	document.getElementById("task-list").appendChild(taskElement);
	//Input temizlenir, seçili tarihler sıfırlanır.
	selectedDueDate = null;
	selectedReminder = null;
	taskInput.value = "";

	if (currentView === "planlanan") updatePlanlananView(); //Planlanan görünümdeyse, görev doğru kategoriye atanır.

	saveTasksToStorage(); //LocalStorage güncellenir.
}

addTaskBtn.addEventListener("click", addTask);
taskInput.addEventListener("keypress", (e) => {
	if (e.key === "Enter") addTask();
});

/* ═══════════════════════════════════════
   ARAMA ÇUBUĞU
═══════════════════════════════════════ */
const searchInput = document.getElementById("search-input"); //Kullanıcının yazdığı arama metni
const searchBtn = document.getElementById("search-btn"); //arama butonu
const aramaView = document.getElementById("arama-view"); //Arama sonuçlarının gösterileceği view
const aramaList = document.getElementById("arama-list"); //Arama sonuçlarını listeleyeceğimiz <ul>
const aramaNoResults = document.getElementById("arama-no-results"); //Sonuç yoksa gösterilecek mesaj

let searchActive = false;

function getAllTasks() {
	//LocalStorage’dan tüm görevleri alır.
	// localStorage'dan tüm görevleri oku - DOM karmaşasından bağımsız
	const raw = localStorage.getItem("todo-tasks");
	if (!raw) return [];
	try {
		const tasks = JSON.parse(raw); //Görevler JSON’dan okunur ve her birinin DOM’daki <li> elementi bulunur.
		// Her task için DOM'daki orijinal li'yi bul, yoksa atla
		const all = [];
		for (const task of tasks) {
			const li = document.querySelector(`.task-item[data-id="${task.id}"]`);
			if (li) all.push(li);
		}
		return all;
	} catch {
		//DOM elementini bulamazsa atlar (örn. silinmiş görevler).
		return [];
	} //Bu sayede arama işlemi DOM’daki güncel görevlere göre yapılır, localStorage’dan bağımsız olarak.
}

function runSearch() {
	//Arama yapılacak metin alınır.
	const query = searchInput.value.trim();
	if (!query) {
		closeSearchView(); //eğer boşsa arama kapatılır.
		return;
	}

	const allTasks = getAllTasks(); //Eşleşen görevleri bulmak
	const matches = allTasks
		.filter(
			(
				li, //Tüm görevler filtrelenir: görev metni arama metni ile başlıyorsa.
			) =>
				li
					.querySelector(".task-text")
					.textContent.toLowerCase()
					.startsWith(query.toLowerCase()),
		)
		.sort(
			(
				a,
				b, //Sonra alfabetik olarak sıralanır (Türkçe karakter duyarlılığıyla).
			) =>
				a
					.querySelector(".task-text")
					.textContent.toLocaleLowerCase("tr")
					.localeCompare(
						b.querySelector(".task-text").textContent.toLocaleLowerCase("tr"),
						"tr",
						{ sensitivity: "base" },
					),
		);
	//Arama view’u açmak ve ana view’ları gizlemek;
	// Tüm view'ları gizle, arama view'unu göster
	gunumView.style.display = "none";
	planlananView.style.display = "none";
	tamamlananView.style.display = "none";
	aramaView.style.display = "block";
	searchActive = true;

	// Arama listesini temizle
	aramaList.innerHTML = "";
	//Sonuç yoksa mesaj göstermek
	if (matches.length === 0) {
		aramaNoResults.style.display = "block";
		return;
	}

	aramaNoResults.style.display = "none";

	for (const li of matches) {
		// Orijinal görev kartının kopyasını oluştur
		const clone = li.cloneNode(true);
		const taskId = li.dataset.id;

		// Klondaki checkbox event
		const cloneCheckbox = clone.querySelector(".task-checkbox");
		const cloneCheckIcon = cloneCheckbox.querySelector("i");
		const cloneTaskText = clone.querySelector(".task-text");
		cloneCheckbox.addEventListener("click", (e) => {
			e.stopPropagation();
			const isChecked = cloneCheckbox.classList.toggle("checked");
			cloneTaskText.classList.toggle("completed");
			cloneCheckIcon.style.display = isChecked ? "block" : "none";
			// Orijinal görevi de güncelle
			li.querySelector(".task-checkbox").classList.toggle("checked", isChecked);
			li.querySelector(".task-text").classList.toggle("completed", isChecked);
			li.querySelector(".task-checkbox i").style.display = isChecked
				? "block"
				: "none";
			li.dataset.completed = isChecked;
			if (isChecked) triggerSakuraAnimation();
			saveTasksToStorage();
		});

		// Klondaki favori event
		const cloneFavBtn = clone.querySelector(".favorite-btn");
		const cloneFavIcon = cloneFavBtn.querySelector("i");
		cloneFavBtn.addEventListener("click", (e) => {
			e.stopPropagation();
			const isFav = li.dataset.favorite === "true";
			li.dataset.favorite = isFav ? "false" : "true";
			clone.dataset.favorite = li.dataset.favorite;
			cloneFavIcon.classList.toggle("fa-solid", !isFav);
			cloneFavIcon.classList.toggle("fa-regular", isFav);
			li.querySelector(".favorite-btn i").classList.toggle("fa-solid", !isFav);
			li.querySelector(".favorite-btn i").classList.toggle("fa-regular", isFav);
			saveTasksToStorage();
		});

		// Klona tıklayınca detay sidebar aç (orijinal görevi kullan)
		clone.addEventListener("click", () => openDetailSidebar(li));

		// Orijinal görev gizli olsa bile klonu her zaman göster
		clone.style.display = "flex";

		aramaList.appendChild(clone);
	}
}

function closeSearchView() {
	searchActive = false;
	aramaView.style.display = "none";
	aramaList.innerHTML = "";
	// setView'daki "aynı view ise return" koşulunu atlatmak için önce null yap
	const savedView = currentView;
	currentView = null;
	if (savedView === "gunum") setView("gunum", "Günüm", menuGunum);
	else if (savedView === "onemli") setView("onemli", "Önemli", menuOnemli);
	else if (savedView === "planlanan")
		setView("planlanan", "Planlanan", menuPlanlanan);
	else if (savedView === "tamamlanan")
		setView("tamamlanan", "Tamamlanan", menuTamamlanan);
}

searchBtn.addEventListener("click", () => runSearch());

searchInput.addEventListener("keydown", (e) => {
	if (e.key === "Enter") runSearch();
	else if (e.key === "Escape") {
		searchInput.value = "";
		closeSearchView();
		searchInput.blur();
	}
});

searchInput.addEventListener("input", () => {
	const query = searchInput.value.trim();
	if (query === "") {
		closeSearchView();
	} else {
		runSearch();
	}
});

/* ═══════════════════════════════════════
   BİLDİRİM (ANIMSATİCİ) SİSTEMİ

   Tarayıcı Notification API kullanır.
   İzin yoksa ekranda toast gösterir.
═══════════════════════════════════════ */
if ("Notification" in window && Notification.permission === "default") {
	//Tarayıcı Notification API desteğini kontrol eder.
	Notification.requestPermission(); //Kullanıcıdan izin istenir (requestPermission).
}

const reminderTimers = new Map(); //her görev için zamanlayıcıları saklamak için Map kullanılır.

function scheduleReminder(li) {
	const reminderISO = li.dataset.reminder; //Görev için belirlenmiş hatırlatma zamanı (dataset.reminder) alınır.
	if (!reminderISO) return;

	const delay = new Date(reminderISO).getTime() - Date.now(); //Zaman delay olarak hesaplanır ve setTimeout ile hatırlatma tetiklenir.
	if (delay <= 0) return;

	if (reminderTimers.has(li.dataset.id)) {
		clearTimeout(reminderTimers.get(li.dataset.id));
	}

	const timerId = setTimeout(() => {
		//Eğer tarayıcı izin verdiyse Notification, yoksa ekranda toast gösterir.
		const taskText = li.querySelector(".task-text")?.textContent || "Görev";
		if ("Notification" in window && Notification.permission === "granted") {
			new Notification("⏰ Görev Hatırlatıcı", {
				body: taskText,
				icon: "images/sakura-tree.png",
			});
		} else {
			showToast(`⏰ Hatırlatıcı: ${taskText}`);
		}
		reminderTimers.delete(li.dataset.id);
	}, delay);

	reminderTimers.set(li.dataset.id, timerId);
}

function showToast(message) {
	const toast = document.createElement("div");
	toast.className = "reminder-toast";
	toast.textContent = message;
	document.body.appendChild(toast);
	setTimeout(() => toast.classList.add("show"), 10);
	setTimeout(() => {
		toast.classList.remove("show");
		setTimeout(() => toast.remove(), 400);
	}, 4000); //Ekranın alt köşesinde geçici bir bildirim gösterir, 4 saniye sonra kaybolur.
}

/* ═══════════════════════════════════════
   SAĞ SIDEBAR - GÖREV DETAYLARI
═══════════════════════════════════════ */
const detailSidebar = document.getElementById("detail-sidebar");
const detailCheckbox = document.getElementById("detail-checkbox");
const detailTaskName = document.getElementById("detail-task-name");
const detailFavBtn = document.getElementById("detail-fav-btn");
const detailReminderLabel = document.getElementById("detail-reminder-label");
const detailDuedateLabel = document.getElementById("detail-duedate-label");
const detailNoteTextarea = document.getElementById("detail-note-textarea");
const detailCloseBtn = document.getElementById("detail-close-btn");
const detailDeleteBtn = document.getElementById("detail-delete-btn");
const detailCreatedInfo = document.getElementById("detail-created-info");

let selectedTask = null;

function openDetailSidebar(taskEl) {
	for (const t of document.querySelectorAll(".task-item.selected")) {
		t.classList.remove("selected");
	}

	selectedTask = taskEl;
	taskEl.classList.add("selected");

	const text = taskEl.querySelector(".task-text").textContent;
	const isChecked = taskEl
		.querySelector(".task-checkbox")
		.classList.contains("checked");
	const isFav = taskEl.dataset.favorite === "true";
	const dueDate = taskEl.dataset.dueDate || null;
	const note = taskEl.dataset.note || "";
	const reminder = taskEl.dataset.reminder || "";
	const createdDate = taskEl.dataset.createdDate;

	detailTaskName.textContent = text;
	detailTaskName.classList.toggle("completed", isChecked);

	detailCheckbox.classList.toggle("checked", isChecked);
	detailCheckbox.querySelector("i").style.display = isChecked
		? "block"
		: "none";

	detailFavBtn.querySelector("i").className = isFav
		? "fa-solid fa-star"
		: "fa-regular fa-star";

	updateDetailDueDateLabel(dueDate);
	updateDetailReminderLabel(reminder);

	detailNoteTextarea.value = note;

	if (createdDate) {
		detailCreatedInfo.textContent =
			new Date(createdDate).toLocaleDateString("tr-TR", {
				day: "numeric",
				month: "long",
				year: "numeric",
			}) + " tarihinde oluşturuldu";
	}

	detailSidebar.classList.add("open");
}

function closeDetailSidebar() {
	detailSidebar.classList.remove("open");
	if (selectedTask) {
		selectedTask.classList.remove("selected");
		selectedTask = null;
	}
}

function updateDetailDueDateLabel(dueDateISO) {
	if (dueDateISO) {
		const formatted = new Date(dueDateISO).toLocaleDateString("tr-TR", {
			day: "numeric",
			month: "long",
			year: "numeric",
		});
		detailDuedateLabel.textContent = formatted;
		detailDuedateLabel.classList.add("has-value");
	} else {
		detailDuedateLabel.textContent = "Son tarih ekle";
		detailDuedateLabel.classList.remove("has-value");
	}
}

function updateDetailReminderLabel(reminderISO) {
	if (reminderISO) {
		const formatted = new Date(reminderISO).toLocaleString("tr-TR", {
			day: "numeric",
			month: "long",
			hour: "2-digit",
			minute: "2-digit",
		});
		detailReminderLabel.textContent = formatted;
		detailReminderLabel.classList.add("has-value");
	} else {
		detailReminderLabel.textContent = "Bana anımsat";
		detailReminderLabel.classList.remove("has-value");
	}
}

function syncDetailSidebarCheckbox() {
	if (!selectedTask) return;
	const isChecked = selectedTask
		.querySelector(".task-checkbox")
		.classList.contains("checked");
	detailCheckbox.classList.toggle("checked", isChecked);
	detailCheckbox.querySelector("i").style.display = isChecked
		? "block"
		: "none";
	detailTaskName.classList.toggle("completed", isChecked);
}

function syncDetailSidebarFav() {
	if (!selectedTask) return;
	const isFav = selectedTask.dataset.favorite === "true";
	detailFavBtn.querySelector("i").className = isFav
		? "fa-solid fa-star"
		: "fa-regular fa-star";
}

detailCheckbox.addEventListener("click", () => {
	if (!selectedTask) return;
	const taskCheckbox = selectedTask.querySelector(".task-checkbox");
	const isChecked = taskCheckbox.classList.toggle("checked");
	selectedTask.querySelector(".task-text").classList.toggle("completed");
	taskCheckbox.querySelector("i").style.display = isChecked ? "block" : "none";
	syncDetailSidebarCheckbox();
	if (isChecked) triggerSakuraAnimation();
	saveTasksToStorage();
});

detailFavBtn.addEventListener("click", () => {
	if (!selectedTask) return;
	const isFav = selectedTask.dataset.favorite === "true";
	selectedTask.dataset.favorite = isFav ? "false" : "true";
	const taskFavIcon = selectedTask.querySelector(".favorite-btn i");
	taskFavIcon.classList.toggle("fa-solid");
	taskFavIcon.classList.toggle("fa-regular");
	syncDetailSidebarFav();
	if (currentView === "onemli" && selectedTask.dataset.favorite !== "true") {
		closeDetailSidebar();
		renderTasks();
	}
	saveTasksToStorage();
});

detailNoteTextarea.addEventListener("input", () => {
	if (selectedTask) {
		selectedTask.dataset.note = detailNoteTextarea.value;
		saveTasksToStorage();
	}
});

detailCloseBtn.addEventListener("click", closeDetailSidebar);

/* ═══════════════════════════════════════
   DETAY SIDEBAR - SON TARİH DROPDOWN
═══════════════════════════════════════ */
const detailDuedateRow = document.getElementById("detail-duedate-row");
const detailCalendarDropdown = document.getElementById(
	"detail-calendar-dropdown",
);
const detailDatePicker = document.getElementById("detail-date-picker");

detailDuedateRow.addEventListener("click", (e) => {
	if (e.target.closest(".option-dropdown")) return;
	toggleDetailDropdown(detailCalendarDropdown);
});

for (const item of detailCalendarDropdown.querySelectorAll("li")) {
	item.addEventListener("click", (e) => {
		e.stopPropagation();
		if (!selectedTask) return;
		const action = item.dataset.action;
		const today = new Date();

		if (action === "today") {
			setDetailDueDate(today);
		} else if (action === "tomorrow") {
			const tom = new Date(today);
			tom.setDate(tom.getDate() + 1);
			setDetailDueDate(tom);
		} else if (action === "next-week") {
			const nw = new Date(today);
			nw.setDate(nw.getDate() + 7);
			setDetailDueDate(nw);
		} else if (action === "remove") {
			removeDetailDueDate();
		} else if (action === "custom") {
			if (detailDatePicker.showPicker) detailDatePicker.showPicker();
			else {
				detailDatePicker.focus();
				detailDatePicker.click();
			}
			return;
		}
		detailCalendarDropdown.classList.remove("show");
	});
}

detailDatePicker.addEventListener("change", (e) => {
	if (e.target.value && selectedTask) {
		setDetailDueDate(new Date(e.target.value));
		detailCalendarDropdown.classList.remove("show");
	}
});

function setDetailDueDate(date) {
	if (!selectedTask) return;
	selectedTask.dataset.dueDate = date.toISOString();
	const formatted = date.toLocaleDateString("tr-TR", {
		day: "numeric",
		month: "long",
	});
	selectedTask.querySelector(".due-date").innerHTML =
		`<i class="fa-regular fa-calendar"></i> ${formatted}`;
	updateDetailDueDateLabel(date.toISOString());
	saveTasksToStorage();
}

function removeDetailDueDate() {
	if (!selectedTask) return;
	delete selectedTask.dataset.dueDate;
	selectedTask.querySelector(".due-date").textContent = "-";
	updateDetailDueDateLabel(null);
	saveTasksToStorage();
}

/* ═══════════════════════════════════════
   DETAY SIDEBAR - ANIMSATİCİ DROPDOWN
═══════════════════════════════════════ */
const detailReminderRow = document.getElementById("detail-reminder-row");
const detailBellDropdown = document.getElementById("detail-bell-dropdown");
const detailDatetimePicker = document.getElementById("detail-datetime-picker");

detailReminderRow.addEventListener("click", (e) => {
	if (e.target.closest(".option-dropdown")) return;
	toggleDetailDropdown(detailBellDropdown);
});

for (const item of detailBellDropdown.querySelectorAll("li")) {
	item.addEventListener("click", (e) => {
		e.stopPropagation();
		if (!selectedTask) return;
		const action = item.dataset.action;
		const now = new Date();
		let reminder = null;

		if (action === "later-today") {
			now.setHours(18, 0, 0, 0);
			reminder = now;
		} else if (action === "tomorrow-morning") {
			const tom = new Date(now);
			tom.setDate(tom.getDate() + 1);
			tom.setHours(9, 0, 0, 0);
			reminder = tom;
		} else if (action === "next-week") {
			const nw = new Date(now);
			const day = nw.getDay();
			const diff = nw.getDate() - day + (day === 0 ? -6 : 1) + 7;
			nw.setDate(diff);
			nw.setHours(9, 0, 0, 0);
			reminder = nw;
		} else if (action === "custom") {
			if (detailDatetimePicker.showPicker) detailDatetimePicker.showPicker();
			else {
				detailDatetimePicker.focus();
				detailDatetimePicker.click();
			}
			return;
		}

		if (reminder) {
			selectedTask.dataset.reminder = reminder.toISOString();
			updateDetailReminderLabel(reminder.toISOString());
			scheduleReminder(selectedTask);
			saveTasksToStorage();
		}
		detailBellDropdown.classList.remove("show");
	});
}

detailDatetimePicker.addEventListener("change", (e) => {
	if (e.target.value && selectedTask) {
		const rem = new Date(e.target.value);
		selectedTask.dataset.reminder = rem.toISOString();
		updateDetailReminderLabel(rem.toISOString());
		scheduleReminder(selectedTask);
		saveTasksToStorage();
		detailBellDropdown.classList.remove("show");
	}
});

function toggleDetailDropdown(dropdown) {
	for (const d of document.querySelectorAll(
		"#detail-bell-dropdown, #detail-calendar-dropdown",
	)) {
		if (d !== dropdown) d.classList.remove("show");
	}
	dropdown.classList.toggle("show");
}

/* ═══════════════════════════════════════
   GÖREV SİLME
═══════════════════════════════════════ */
const deleteModalOverlay = document.getElementById("delete-modal-overlay"); //tüm ekranı karartan overlay
const modalCancelBtn = document.getElementById("modal-cancel-btn"); //iptal butonu
const modalConfirmBtn = document.getElementById("modal-confirm-btn"); //onay butonu

detailDeleteBtn.addEventListener("click", () => {
	deleteModalOverlay.classList.add("show");
});

modalCancelBtn.addEventListener("click", () => {
	deleteModalOverlay.classList.remove("show");
});

modalConfirmBtn.addEventListener("click", () => {
	if (selectedTask) {
		if (reminderTimers.has(selectedTask.dataset.id)) {
			clearTimeout(reminderTimers.get(selectedTask.dataset.id));
			reminderTimers.delete(selectedTask.dataset.id);
		}
		selectedTask.remove();
		closeDetailSidebar();
		saveTasksToStorage();
	}
	deleteModalOverlay.classList.remove("show");
});

deleteModalOverlay.addEventListener("click", (e) => {
	if (e.target === deleteModalOverlay)
		deleteModalOverlay.classList.remove("show");
});

/* ═══════════════════════════════════════
   ANA GÖREV EKLEME DROPDOWN'LARI
═══════════════════════════════════════ */
const calendarBtn = document.getElementById("calendar-btn");
const calendarDropdown = document.getElementById("calendar-dropdown");
const customDatePicker = document.getElementById("custom-date-picker");

const bellBtn = document.getElementById("bell-btn");
const bellDropdown = document.getElementById("bell-dropdown");
const customDateTimePicker = document.getElementById("custom-datetime-picker");

let selectedDueDate = null;
let selectedReminder = null;

function toggleDropdown(dropdown, btn) {
	const isShown = dropdown.classList.contains("show");
	for (const d of document.querySelectorAll(".option-dropdown"))
		d.classList.remove("show");
	for (const b of document.querySelectorAll(".task-action-btn"))
		b.classList.remove("active");
	if (!isShown) {
		dropdown.classList.add("show");
		btn.classList.add("active");
	}
}

document.addEventListener("click", (e) => {
	if (
		!e.target.closest(".option-wrapper") &&
		!e.target.closest("#detail-duedate-row") &&
		!e.target.closest("#detail-reminder-row") &&
		!e.target.closest(".settings-modal") &&
		!e.target.closest("#settings-btn")
	) {
		for (const d of document.querySelectorAll(".option-dropdown"))
			d.classList.remove("show");
		for (const b of document.querySelectorAll(".task-action-btn"))
			b.classList.remove("active");
	}
});

calendarBtn.addEventListener("click", () =>
	toggleDropdown(calendarDropdown, calendarBtn),
);
bellBtn.addEventListener("click", () => toggleDropdown(bellDropdown, bellBtn));

for (const item of calendarDropdown.querySelectorAll("li")) {
	item.addEventListener("click", () => {
		const action = item.dataset.action;
		const today = new Date();
		if (action === "today") {
			selectedDueDate = today;
		} else if (action === "tomorrow") {
			const tomorrow = new Date(today);
			tomorrow.setDate(tomorrow.getDate() + 1);
			selectedDueDate = tomorrow;
		} else if (action === "next-week") {
			const nextWeek = new Date(today);
			nextWeek.setDate(nextWeek.getDate() + 7);
			selectedDueDate = nextWeek;
		} else if (action === "custom") {
			if (customDatePicker.showPicker) customDatePicker.showPicker();
			else {
				customDatePicker.focus();
				customDatePicker.click();
			}
			return;
		}
		calendarDropdown.classList.remove("show");
		calendarBtn.classList.remove("active");
	});
}

customDatePicker.addEventListener("change", (e) => {
	if (e.target.value) {
		selectedDueDate = new Date(e.target.value);
		calendarDropdown.classList.remove("show");
		calendarBtn.classList.remove("active");
	}
});

for (const item of bellDropdown.querySelectorAll("li")) {
	item.addEventListener("click", () => {
		const action = item.dataset.action;
		const now = new Date();
		if (action === "later-today") {
			now.setHours(18, 0, 0, 0);
			selectedReminder = now;
		} else if (action === "tomorrow-morning") {
			const tomorrow = new Date(now);
			tomorrow.setDate(tomorrow.getDate() + 1);
			tomorrow.setHours(9, 0, 0, 0);
			selectedReminder = tomorrow;
		} else if (action === "next-week") {
			const nextWeek = new Date(now);
			const day = nextWeek.getDay();
			const diff = nextWeek.getDate() - day + (day === 0 ? -6 : 1) + 7;
			nextWeek.setDate(diff);
			nextWeek.setHours(9, 0, 0, 0);
			selectedReminder = nextWeek;
		} else if (action === "custom") {
			if (customDateTimePicker.showPicker) customDateTimePicker.showPicker();
			else {
				customDateTimePicker.focus();
				customDateTimePicker.click();
			}
			return;
		}
		bellDropdown.classList.remove("show");
		bellBtn.classList.remove("active");
	});
}

customDateTimePicker.addEventListener("change", (e) => {
	if (e.target.value) {
		selectedReminder = new Date(e.target.value);
		bellDropdown.classList.remove("show");
		bellBtn.classList.remove("active");
	}
});

/* ═══════════════════════════════════════
   PLANLANAN HEADER TOGGLE
═══════════════════════════════════════ */
for (const header of document.querySelectorAll(".planlanan-header")) {
	header.addEventListener("click", () => {
		if (header.classList.contains("disabled")) return;
		header.classList.toggle("collapsed");
		header.nextElementSibling.classList.toggle("collapsed");
	});
}

/* ═══════════════════════════════════════
   SAKURA ANİMASYONU
═══════════════════════════════════════ */
const sakuraContainer = document.getElementById("sakura-container");
const petalImages = ["images/petals.png", "images/sakura.png"];

function triggerSakuraAnimation() {
	if (!sakuraContainer) return;
	for (let i = 0; i < 40; i++) {
		const petal = document.createElement("div");
		petal.classList.add("petal");
		const img = document.createElement("img");
		img.src = petalImages[Math.floor(Math.random() * petalImages.length)];
		petal.appendChild(img);
		petal.style.width = `${Math.random() * 15 + 15}px`;
		petal.style.height = petal.style.width;
		petal.style.left = `${Math.random() * 100}vw`;
		petal.style.animationDuration = `${Math.random() * 5 + 5}s`;
		petal.style.animationDelay = `${Math.random() * 5}s`;
		petal.style.setProperty("--sway-amount", `${Math.random() * 100 - 50}px`);
		petal.style.setProperty("--rotation-amount", `${Math.random() * 360}deg`);
		sakuraContainer.appendChild(petal);
		petal.addEventListener("animationend", () => petal.remove()); //Bu çok önemli çünkü: yoksa sayfa yüzlerce element ile dolar.
	}
}

/* ═══════════════════════════════════════
   BAŞLANGIÇ: localStorage'dan yükle
═══════════════════════════════════════ */
loadTasksFromStorage();

/* ═══════════════════════════════════════
   YARDIM MODAL
═══════════════════════════════════════ */
const helpBtn = document.getElementById("help-btn");
const helpModalOverlay = document.getElementById("help-modal-overlay");
const helpCloseBtn = document.getElementById("help-close-btn");
const helpCloseX = document.getElementById("help-close-x");

helpBtn.addEventListener("click", () => helpModalOverlay.classList.add("show"));
helpCloseBtn.addEventListener("click", () =>
	helpModalOverlay.classList.remove("show"),
);
helpCloseX.addEventListener("click", () =>
	helpModalOverlay.classList.remove("show"),
);
helpModalOverlay.addEventListener("click", (e) => {
	if (e.target === helpModalOverlay) helpModalOverlay.classList.remove("show");
});

// SSS akordiyon
for (const item of document.querySelectorAll(".faq-item")) {
	item.querySelector(".faq-question").addEventListener("click", () => {
		const isOpen = item.classList.contains("open");
		for (const i of document.querySelectorAll(".faq-item"))
			i.classList.remove("open");
		if (!isOpen) item.classList.add("open");
	});
}

/* ═══════════════════════════════════════
   AYARLAR MODAL
═══════════════════════════════════════ */
const settingsBtn = document.getElementById("settings-btn");
const settingsModalOverlay = document.getElementById("settings-modal-overlay");
const settingsCloseBtn = document.getElementById("settings-close-btn");
const settingsCloseX = document.getElementById("settings-close-x");
const markAllDoneBtn = document.getElementById("mark-all-done-btn");
const deleteAllBtn = document.getElementById("delete-all-btn");

settingsBtn.addEventListener("click", () =>
	settingsModalOverlay.classList.add("show"),
);
settingsCloseBtn.addEventListener("click", () =>
	settingsModalOverlay.classList.remove("show"),
);
settingsCloseX.addEventListener("click", () =>
	settingsModalOverlay.classList.remove("show"),
);
settingsModalOverlay.addEventListener("click", (e) => {
	if (e.target === settingsModalOverlay)
		settingsModalOverlay.classList.remove("show");
});

// Tümünü tamamlandı işaretle
markAllDoneBtn.addEventListener("click", () => {
	for (const li of document.querySelectorAll(".task-item")) {
		const checkbox = li.querySelector(".task-checkbox");
		const checkIcon = checkbox.querySelector("i");
		const taskText = li.querySelector(".task-text");
		if (!checkbox.classList.contains("checked")) {
			checkbox.classList.add("checked");
			taskText.classList.add("completed");
			checkIcon.style.display = "block";
		}
	}
	saveTasksToStorage();
	settingsModalOverlay.classList.remove("show");
	triggerSakuraAnimation();
});

// Tüm görevleri sil
deleteAllBtn.addEventListener("click", () => {
	if (!confirm("Tüm görevler silinecek. Emin misin?")) return;
	for (const li of [...document.querySelectorAll(".task-item")]) {
		if (reminderTimers.has(li.dataset.id)) {
			clearTimeout(reminderTimers.get(li.dataset.id));
			reminderTimers.delete(li.dataset.id);
		}
		li.remove();
	}
	closeDetailSidebar();
	saveTasksToStorage();
	settingsModalOverlay.classList.remove("show");
});

/* ═══════════════════════════════════════
   SIRALAMA
═══════════════════════════════════════ */
const sortBtn = document.getElementById("sort-btn");
const sortDropdown = document.getElementById("sort-dropdown");
let currentSort = "default";

sortBtn.addEventListener("click", (e) => {
	e.stopPropagation();
	sortDropdown.classList.toggle("show");
	sortBtn.classList.toggle("active");
});

document.addEventListener("click", (e) => {
	if (!e.target.closest("#sort-wrapper")) {
		sortDropdown.classList.remove("show");
		sortBtn.classList.remove("active");
	}
});

for (const option of sortDropdown.querySelectorAll(".sort-option")) {
	option.addEventListener("click", () => {
		currentSort = option.dataset.sort;
		for (const o of sortDropdown.querySelectorAll(".sort-option"))
			o.classList.remove("active");
		option.classList.add("active");
		sortDropdown.classList.remove("show");
		sortBtn.classList.remove("active");
		applySorting();
	});
}

function applySorting() {
	// Sadece günüm/önemli view'da çalış — planlanan ve tamamlanan kendi düzeninde
	if (currentView !== "gunum" && currentView !== "onemli") return;

	const list = document.getElementById("task-list");
	const tasks = [...list.querySelectorAll(".task-item")];

	tasks.sort((a, b) => {
		if (currentSort === "favorite") {
			const aFav = a.dataset.favorite === "true" ? 0 : 1;
			const bFav = b.dataset.favorite === "true" ? 0 : 1;
			return aFav - bFav;
		}
		if (currentSort === "duedate") {
			const aDate = a.dataset.dueDate
				? new Date(a.dataset.dueDate)
				: new Date("9999");
			const bDate = b.dataset.dueDate
				? new Date(b.dataset.dueDate)
				: new Date("9999");
			return aDate - bDate;
		}
		if (currentSort === "alpha") {
			return a
				.querySelector(".task-text")
				.textContent.toLocaleLowerCase("tr")
				.localeCompare(
					b.querySelector(".task-text").textContent.toLocaleLowerCase("tr"),
					"tr",
					{ sensitivity: "base" },
				);
		}
		// default: eklenme tarihi (yeniden eskiye)
		const aCreated = new Date(a.dataset.createdDate || 0);
		const bCreated = new Date(b.dataset.createdDate || 0);
		return bCreated - aCreated;
	});

	for (const task of tasks) list.appendChild(task);

	// Önemli view'da gizlilik durumunu koru
	if (currentView === "onemli") renderTasks();
}
