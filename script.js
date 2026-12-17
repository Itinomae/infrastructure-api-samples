// APIのベースURL
const base = "https://infrastructure-tourism-api.t-syunpei0517.workers.dev";

// 施設情報を検索する関数
async function searchInfrastructure() {
    const name = document.getElementById("name").value.trim();
    const category = document.getElementById("category").value;
    const message = document.getElementById("message");
    const result = document.getElementById("result");
    const button = document.getElementById("searchButton");

    result.replaceChildren();
    message.textContent = "検索中...";
    button.disabled = true;

    // クエリパラメータの作成
    const params = new URLSearchParams();
    if (name) params.append("name", name);
    if (category) params.append("category", category);
    const url = base + "/api/infrastructure-tourism?" + params;

    try {
        const response = await fetch(url, {
            method: "GET",
            headers: { "Accept": "application/json" }
        });
        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }
        const data = await response.json();
        if (!data.success) {
            throw new Error(data.message || "検索に失敗しました");
        }
        message.textContent = `検索結果：${data.count}件`;
        if (data.count === 0) {
            message.textContent = "該当する施設がありません。";
            return;
        }
        for (const item of data.result) {
            displayFacility(item, result);
        }
    } catch (error) {
        message.textContent = "データの取得に失敗しました：" + error.message;
        console.error(error);
    } finally {
        button.disabled = false;
    }
}

// 施設情報をHTMLに表示する関数
function displayFacility(item, result) {
    const card = document.createElement("div");
    card.className = "facility";
    const title = document.createElement("h2");
    title.textContent = item.name;
    card.appendChild(title);

    const category = document.createElement("p");
    category.className = "category";
    category.textContent = (item.category || []).join(" / ");
    card.appendChild(category);

    if (item.imageUrl) {
        const image = document.createElement("img");
        image.src = item.imageUrl;
        image.alt = item.name;
        image.loading = "lazy";
        card.appendChild(image);
    }

    const fields = {
        "所在地": item.address,
        "路線・河川名": item.roadRiverName,
        "管理者": item.infrastructureOperator,
        "施設規模": item.facilitySize,
        "施設詳細": item.detail,
        "最寄り駅": item.nearestStation,
        "周辺観光地": (item.nearbyTouristSpots || []).join("、"),
        "地域の特産品": (item.localSpecialties || []).join("、"),
        "施設解説": item.explanation
    };
    for (const [label, value] of Object.entries(fields)) {
        const paragraph = document.createElement("p");
        const heading = document.createElement("strong");
        heading.textContent = label + "：";
        paragraph.appendChild(heading);
        paragraph.appendChild(document.createTextNode(value || "情報なし"));
        card.appendChild(paragraph);
    }
    result.appendChild(card);
}

document.getElementById("searchButton")
    .addEventListener("click", searchInfrastructure);
