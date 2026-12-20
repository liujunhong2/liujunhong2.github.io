let cycleReportConfig = {};

document.addEventListener("DOMContentLoaded", async function () {
  try {
    const response = await fetch("/cycle-report.json", { cache: "no-store" });
    if (response.ok) cycleReportConfig = await response.json();
  } catch (error) {
    cycleReportConfig = {};
  }
  let totalPrice = 0;

  document.querySelectorAll(".price").forEach(item => {
    const price = Number(item.dataset.price);

    if (!Number.isNaN(price)) {
      totalPrice += price;
    }
  });

  const totalPriceEl = document.getElementById("total-price");

  if (totalPriceEl) {
    totalPriceEl.innerText = totalPrice.toFixed(2) + " ￥";
  }

  let totalDistance = 0;

  document.querySelectorAll(".distance").forEach(item => {
    const distance = Number(item.dataset.distance);

    if (!Number.isNaN(distance)) {
      totalDistance += distance;
    }
  });

  const totalDistanceEl = document.getElementById("total-distance");

  if (totalDistanceEl) {
    totalDistanceEl.innerText = totalDistance.toFixed(2) + " km";
  }

  const rideMap = new Map();
  const rideTargets = new Map();

  document.querySelectorAll(".distance[data-date]").forEach(item => {
    const date = item.dataset.date;
    const distance = Number(item.dataset.distance);

    if (!date || Number.isNaN(distance)) return;

    if (!rideTargets.has(date)) {
      const targetId = `ride-${date}`;
      item.id = targetId;
      rideTargets.set(date, targetId);
    }
    
    rideMap.set(date, (rideMap.get(date) || 0) + distance);
  });

  const rides = Array.from(rideMap.entries()).map(([date, distance]) => ({
    date,
    distance,
    year: date.slice(0, 4)
  }));

  const years = Array.from(new Set(rides.map(item => item.year)))
    .sort((a, b) => Number(b) - Number(a));

  const root = document.getElementById("ride-dashboard-root");

  if (!root) return;

  const rideDays = rides.length;
  const maxDistance = rides.length
    ? Math.max(...rides.map(item => item.distance))
    : 0;

  const panel = document.createElement("div");
  panel.className = "ride-github-panel";

  const header = document.createElement("div");
  header.className = "ride-github-header";

  const stats = [
    {
      value: totalDistance.toFixed(2) + " km",
      label: "总里程"
    },
    {
      value: rideDays + " 天",
      label: "骑行天数"
    },
    {
      value: maxDistance.toFixed(2) + " km",
      label: "最远单日"
    },
    {
      value: years.length + " 年",
      label: "记录年份"
    }
  ];

  stats.forEach(stat => {
    const card = document.createElement("div");
    card.className = "ride-stat-card";

    const strong = document.createElement("strong");
    strong.innerText = stat.value;
    
    const span = document.createElement("span");
    span.innerText = stat.label;
    
    card.appendChild(strong);
    card.appendChild(span);
    header.appendChild(card);
  });

  const yearSwitcher = document.createElement("div");
  yearSwitcher.className = "ride-year-switcher";

  const yearsContainer = document.createElement("div");

  panel.appendChild(header);
  panel.appendChild(yearSwitcher);
  panel.appendChild(yearsContainer);

  const footer = document.createElement("div");
  footer.className = "ride-github-footer";

  const less = document.createElement("span");
  less.innerText = "Less";
  footer.appendChild(less);

  for (let i = 0; i <= 4; i++) {
    const box = document.createElement("span");
    box.className = `ride-legend-box level-${i}`;
    footer.appendChild(box);
  }

  const more = document.createElement("span");
  more.innerText = "More";
  footer.appendChild(more);

  panel.appendChild(footer);
  root.appendChild(panel);

  function formatDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");

    return `${y}-${m}-${d}`;
  }

  function getLevel(distance) {
    if (!distance) return 0;
    if (distance <= 20) return 1;
    if (distance <= 40) return 2;
    if (distance <= 60) return 3;
    return 4;
  }

  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];

  function getYearStats(year) {
    const yearRides = rides.filter(item => item.year === year);
    const yearDistance = yearRides.reduce((sum, item) => sum + item.distance, 0);
    const yearDays = yearRides.length;
    const maxRide = yearRides.reduce(
      (currentMax, ride) => ride.distance > currentMax.distance ? ride : currentMax,
      { date: "—", distance: 0 }
    );
    const months = Array.from({ length: 12 }, (_, month) => {
      const monthRides = yearRides.filter(item => Number(item.date.slice(5, 7)) === month + 1);
      return {
        month,
        days: monthRides.length,
        distance: monthRides.reduce((sum, item) => sum + item.distance, 0)
      };
    });
    const activeMonths = months.filter(item => item.days > 0);
    const busiestMonth = activeMonths.reduce(
      (currentMax, item) => item.distance > currentMax.distance ? item : currentMax,
      { month: 0, days: 0, distance: 0 }
    );

    return {
      distance: yearDistance,
      days: yearDays,
      max: maxRide.distance,
      average: yearDays ? yearDistance / yearDays : 0,
      maxRide,
      months,
      activeMonths: activeMonths.length,
      busiestMonth
    };
  }

  function createReportMetric(value, label) {
    const metric = document.createElement("div");
    metric.className = "ride-report-metric";

    const strong = document.createElement("strong");
    strong.innerText = value;

    const span = document.createElement("span");
    span.innerText = label;

    metric.appendChild(strong);
    metric.appendChild(span);
    return metric;
  }

  function renderYearReport(year, stats, report, reportButton) {
    const copy = cycleReportConfig[year] || {
      title: "和风一起，继续出发",
      subtitle: "每一次踩踏，都会在这一年的路线上留下痕迹。",
      tags: ["骑行日常", "路线记录"]
    };

    const hero = document.createElement("div");
    hero.className = "ride-report-hero";

    const heroCopy = document.createElement("div");
    const eyebrow = document.createElement("p");
    eyebrow.className = "ride-report-eyebrow";
    eyebrow.innerText = `${year} · YEAR IN MOTION`;
    const title = document.createElement("h4");
    title.className = "ride-report-title";
    title.innerText = copy.title;
    const subtitle = document.createElement("p");
    subtitle.className = "ride-report-subtitle";
    subtitle.innerText = copy.subtitle;
    heroCopy.appendChild(eyebrow);
    heroCopy.appendChild(title);
    heroCopy.appendChild(subtitle);

    const heroDistance = document.createElement("div");
    heroDistance.className = "ride-report-hero-distance";
    const distanceValue = document.createElement("strong");
    distanceValue.innerText = stats.distance.toFixed(2);
    const distanceLabel = document.createElement("span");
    distanceLabel.innerText = "公里 · 年度总里程";
    heroDistance.appendChild(distanceValue);
    heroDistance.appendChild(distanceLabel);

    hero.appendChild(heroCopy);
    hero.appendChild(heroDistance);
    report.appendChild(hero);

    const content = document.createElement("div");
    content.className = "ride-report-content";

    const metrics = document.createElement("div");
    metrics.className = "ride-report-metrics";
    [
      [stats.days + " 天", "骑行天数"],
      [stats.average.toFixed(2) + " km", "日均里程"],
      [stats.max.toFixed(2) + " km", "最远单日"]
    ].forEach(([value, label]) => metrics.appendChild(createReportMetric(value, label)));
    content.appendChild(metrics);

    const monthly = document.createElement("div");
    const monthlyTitle = document.createElement("h5");
    monthlyTitle.className = "ride-report-section-label";
    monthlyTitle.innerText = "RHYTHM · 月度节奏";
    monthly.appendChild(monthlyTitle);

    const monthList = document.createElement("ul");
    monthList.className = "ride-report-months-list";
    const maxMonthDistance = Math.max(...stats.months.map(item => item.distance), 1);
    stats.months.forEach(item => {
      const row = document.createElement("li");
      if (item.distance === 0) row.className = "is-empty";
      const monthName = document.createElement("span");
      monthName.innerText = `${item.month + 1} 月 · ${item.days} 天`;
      const bar = document.createElement("div");
      bar.className = "ride-report-month-bar";
      const barFill = document.createElement("span");
      barFill.style.width = `${Math.max(8, item.distance / maxMonthDistance * 100)}%`;
      bar.appendChild(barFill);
      const monthDistance = document.createElement("span");
      monthDistance.innerText = `${item.distance.toFixed(2)} km`;
      row.appendChild(monthName);
      row.appendChild(bar);
      row.appendChild(monthDistance);
      monthList.appendChild(row);
    });
    monthly.appendChild(monthList);
    content.appendChild(monthly);

    const lower = document.createElement("div");
    lower.className = "ride-report-lower";

    const highlights = document.createElement("div");
    const highlightsTitle = document.createElement("h5");
    highlightsTitle.className = "ride-report-section-label";
    highlightsTitle.innerText = "MOMENTS · 年度亮点";
    highlights.appendChild(highlightsTitle);
    const highlightList = document.createElement("ul");
    highlightList.className = "ride-report-highlights";

    const highlightRows = [
      ["最远一骑", `${stats.maxRide.date} · ${stats.maxRide.distance.toFixed(2)} km`],
      ["最活跃月份", stats.busiestMonth.days ? `${stats.busiestMonth.month + 1} 月 · ${stats.busiestMonth.distance.toFixed(2)} km` : "—"],
      ["记录跨度", `${stats.activeMonths} 个月`]
    ];
    highlightRows.forEach(([label, value]) => {
      const row = document.createElement("li");
      const labelEl = document.createElement("span");
      labelEl.innerText = label;
      const valueEl = document.createElement("span");
      valueEl.innerText = value;
      row.appendChild(labelEl);
      row.appendChild(valueEl);
      highlightList.appendChild(row);
    });
    highlights.appendChild(highlightList);

    const tags = document.createElement("div");
    const tagsTitle = document.createElement("h5");
    tagsTitle.className = "ride-report-section-label";
    tagsTitle.innerText = "MARKS · 这一年的关键词";
    tags.appendChild(tagsTitle);
    const tagList = document.createElement("div");
    tagList.className = "ride-report-tags";
    copy.tags.forEach(label => {
      const tag = document.createElement("span");
      tag.className = "ride-report-tag";
      tag.innerText = label;
      tagList.appendChild(tag);
    });
    tags.appendChild(tagList);

    lower.appendChild(highlights);
    lower.appendChild(tags);
    content.appendChild(lower);

    if (copy.dataNote) {
      const note = document.createElement("p");
      note.className = "ride-report-note";
      note.innerText = copy.dataNote;
      content.appendChild(note);
    }

    if (copy.summary) {
      const personalSummary = document.createElement("blockquote");
      personalSummary.className = "ride-report-personal-summary";
      personalSummary.innerText = copy.summary;
      content.appendChild(personalSummary);
    }

    report.appendChild(content);

    reportButton.addEventListener("click", function () {
      const isExpanded = reportButton.getAttribute("aria-expanded") === "true";
      reportButton.setAttribute("aria-expanded", String(!isExpanded));
      reportButton.innerText = isExpanded ? "年度报告" : "收起报告";
      report.hidden = isExpanded;
    });
  }

  function renderYear(year) {
    const section = document.createElement("section");
    section.className = "ride-year-section";
    section.dataset.year = year;

    const stats = getYearStats(year);
    
    const heading = document.createElement("div");
    heading.className = "ride-year-heading";

    const title = document.createElement("h3");
    title.className = "ride-year-title";
    title.innerText = year;

    const reportButton = document.createElement("button");
    reportButton.type = "button";
    reportButton.className = "ride-report-trigger";
    reportButton.innerText = "年度报告";
    reportButton.setAttribute("aria-expanded", "false");
    const reportId = `ride-report-${year}`;
    reportButton.setAttribute("aria-controls", reportId);

    const report = document.createElement("div");
    report.className = "ride-year-report";
    report.id = reportId;
    report.hidden = true;
    renderYearReport(year, stats, report, reportButton);

    heading.appendChild(title);
    heading.appendChild(reportButton);
    
    const summary = document.createElement("div");
    summary.className = "ride-year-summary";
    summary.innerText = `${year} 年骑行 ${stats.days} 天，累计 ${stats.distance.toFixed(2)} km，最远单日 ${stats.max.toFixed(2)} km`;
    
    const body = document.createElement("div");
    body.className = "ride-github-body";
    
    const months = document.createElement("div");
    months.className = "ride-months";
    
    const gridArea = document.createElement("div");
    gridArea.className = "ride-grid-area";
    
    const weekdays = document.createElement("div");
    weekdays.className = "ride-weekdays";
    
    ["", "Mon", "", "Wed", "", "Fri", ""].forEach(day => {
      const span = document.createElement("span");
      span.innerText = day;
      weekdays.appendChild(span);
    });
    
    const heatmap = document.createElement("div");
    heatmap.className = "ride-heatmap";
    
    const firstDay = new Date(Number(year), 0, 1);
    const lastDay = new Date(Number(year), 11, 31);
    
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - startDate.getDay());
    
    const endDate = new Date(lastDay);
    endDate.setDate(endDate.getDate() + (6 - endDate.getDay()));
    
    let lastMonth = -1;
    
    for (
      let current = new Date(startDate);
      current <= endDate;
      current.setDate(current.getDate() + 1)
    ) {
      const dateStr = formatDate(current);
      const distance = rideMap.get(dateStr) || 0;
      const level = getLevel(distance);
    
      const hasRide = distance > 0 && rideTargets.has(dateStr);
      const cell = document.createElement(hasRide ? "a" : "div");
      cell.className = `ride-cell level-${level}`;
    
      if (current.getFullYear() !== Number(year)) {
        cell.style.visibility = "hidden";
        cell.title = "";
      } else {
        cell.title = distance
          ? `${dateStr}: ${distance.toFixed(2)} km，点击查看记录`
          : `${dateStr}: No ride`;

        if (hasRide) {
          cell.href = `#${rideTargets.get(dateStr)}`;
          cell.setAttribute("aria-label", `${dateStr} 骑行 ${distance.toFixed(2)} km，点击查看记录`);
        }
      }
    
      heatmap.appendChild(cell);
    
      if (current.getDay() === 0) {
        const month = current.getMonth();
        const monthCell = document.createElement("span");
    
        if (
          current.getFullYear() === Number(year) &&
          month !== lastMonth
        ) {
          monthCell.className = "ride-month";
          monthCell.innerText = monthNames[month];
          lastMonth = month;
        } else {
          monthCell.innerText = "";
        }
    
        months.appendChild(monthCell);
      }
    }
    
    gridArea.appendChild(weekdays);
    gridArea.appendChild(heatmap);
    
    body.appendChild(months);
    body.appendChild(gridArea);
    
    section.appendChild(heading);
    section.appendChild(report);
    section.appendChild(summary);
    section.appendChild(body);
    
    yearsContainer.appendChild(section);
  }

  function setActiveYear(targetYear) {
    document.querySelectorAll(".ride-year-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.year === targetYear);
    });

    document.querySelectorAll(".ride-year-section").forEach(section => {
      if (targetYear === "all") {
        section.style.display = "";
      } else {
        section.style.display = section.dataset.year === targetYear ? "" : "none";
      }
    });
  }

  function createYearButton(label, year) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "ride-year-btn";
    button.dataset.year = year;
    button.innerText = label;

    button.addEventListener("click", function () {
      setActiveYear(year);
    });
    
    yearSwitcher.appendChild(button);
  }

  createYearButton("全部", "all");

  years.forEach(year => {
    createYearButton(year, year);
  });

  years.forEach(year => {
    renderYear(year);
  });

  setActiveYear("all");
});
