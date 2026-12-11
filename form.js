
(function () {
  "use strict";

  var form = document.getElementById("booking-form");

  if (!form) {
    return;
  }

  var summary = document.getElementById("error-summary");
  var summaryList = document.getElementById("error-list");
  var summaryTitle = document.getElementById("error-summary-title");
  var success = document.getElementById("form-success");
  var successTitle = document.getElementById("success-title");
  var successText = document.getElementById("success-text");

  function todayString() {
    var now = new Date();
    var month = String(now.getMonth() + 1).padStart(2, "0");
    var day = String(now.getDate()).padStart(2, "0");

    return now.getFullYear() + "-" + month + "-" + day;
  }

  function parseDate(value) {
    var parts = value.split("-");
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  }

  document.getElementById("date").min = todayString();

  var fieldOrder = ["name", "email", "date", "time", "visitors", "visit-type"];

  var firstInputId = {
    name: "name",
    email: "email",
    date: "date",
    time: "time",
    visitors: "visitors",
    "visit-type": "type-general"
  };

  var rules = {
    name: function () {
      var value = form.elements.name.value.trim();

      if (value.length < 2) {
        return "Enter your full name.";
      }

      return "";
    },

    email: function () {
      var value = form.elements.email.value.trim();

      if (value === "") {
        return "Enter your email address.";
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return "Enter an email address in this format: name@example.com.";
      }

      return "";
    },

    date: function () {
      var value = form.elements.date.value;

      if (value === "") {
        return "Choose a date for your visit.";
      }

      var parts = value.split("-");
      var chosen = parseDate(value);

      if (
        isNaN(chosen.getTime()) ||
        chosen.getFullYear() !== Number(parts[0]) ||
        chosen.getMonth() !== Number(parts[1]) - 1 ||
        chosen.getDate() !== Number(parts[2])
      ) {
        return "Enter a real date.";
      }

      if (value < todayString()) {
        return "Choose today or a later date.";
      }

      if (chosen.getDay() === 1) {
        return "We are closed on Mondays. Choose a date from Tuesday to Sunday.";
      }

      return "";
    },

    time: function () {
      if (form.elements.time.value === "") {
        return "Choose a time for your visit.";
      }

      return "";
    },

    visitors: function () {
      var number = Number(form.elements.visitors.value);

      if (
        form.elements.visitors.value === "" ||
        !Number.isInteger(number) ||
        number < 1 ||
        number > 8
      ) {
        return "Enter a whole number of visitors from 1 to 8.";
      }

      return "";
    },

    "visit-type": function () {
      if (!form.querySelector('input[name="visit-type"]:checked')) {
        return "Choose a type of visit.";
      }

      return "";
    }
  };

  function showFieldError(field, message) {
    var error = document.getElementById(field + "-error");
    error.textContent = "Error: " + message;
    error.hidden = false;

    if (field === "visit-type") {
      form.querySelectorAll('input[name="visit-type"]').forEach(function (radio) {
        radio.setAttribute("aria-invalid", "true");
      });
    } else {
      document.getElementById(firstInputId[field]).setAttribute("aria-invalid", "true");
    }
  }

  function clearFieldError(field) {
    var error = document.getElementById(field + "-error");
    error.textContent = "";
    error.hidden = true;

    if (field === "visit-type") {
      form.querySelectorAll('input[name="visit-type"]').forEach(function (radio) {
        radio.removeAttribute("aria-invalid");
      });
    } else {
      document.getElementById(firstInputId[field]).removeAttribute("aria-invalid");
    }
  }

  function checkField(field) {
    var message = rules[field]();

    if (message) {
      showFieldError(field, message);
    } else {
      clearFieldError(field);
    }

    return message;
  }

  function validateAll() {
    var problems = [];

    fieldOrder.forEach(function (field) {
      var message = checkField(field);

      if (message) {
        problems.push({ field: field, message: message });
      }
    });

    return problems;
  }

  function showSummary(problems) {
    summaryList.innerHTML = "";

    problems.forEach(function (problem) {
      var item = document.createElement("li");
      var link = document.createElement("a");

      link.href = "#" + firstInputId[problem.field];
      link.textContent = problem.message;

      item.appendChild(link);
      summaryList.appendChild(item);
    });

    summaryTitle.textContent = problems.length === 1
      ? "There is 1 problem with your booking"
      : "There are " + problems.length + " problems with your booking";

    summary.hidden = false;
    summary.focus();
  }

  function hideSummary() {
    summary.hidden = true;
    summaryList.innerHTML = "";
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var problems = validateAll();

    if (problems.length > 0) {
      showSummary(problems);
      return;
    }

    hideSummary();

    var dateText = parseDate(form.elements.date.value).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric"
    });

    var timeSelect = form.elements.time;
    var timeText = timeSelect.options[timeSelect.selectedIndex].text;
    var visitors = Number(form.elements.visitors.value);

    successText.textContent =
      "Thank you, " + form.elements.name.value.trim() +
      ". We have your request for " +
      (visitors === 1 ? "1 visitor" : visitors + " visitors") +
      " on " + dateText + " at " + timeText +
      ". This is a class project, so no real booking was made.";

    form.hidden = true;
    success.hidden = false;
    form.reset();
    successTitle.focus();
  });

  fieldOrder.forEach(function (field) {
    var inputs = field === "visit-type"
      ? form.querySelectorAll('input[name="visit-type"]')
      : [document.getElementById(firstInputId[field])];

    inputs.forEach(function (input) {
      input.addEventListener("blur", function () {
        if (field !== "visit-type" && input.value === "" && !input.hasAttribute("aria-invalid")) {
          return;
        }

        checkField(field);
      });

      input.addEventListener("input", function () {
        if (input.hasAttribute("aria-invalid")) {
          checkField(field);
        }
      });

      input.addEventListener("change", function () {
        if (input.hasAttribute("aria-invalid")) {
          checkField(field);
        }
      });
    });
  });

  document.getElementById("book-again").addEventListener("click", function () {
    success.hidden = true;
    form.hidden = false;
    document.getElementById("name").focus();
  });

})();
