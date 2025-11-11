$(document).ready(function () {
  var currentQuestionId = "q1"; // Start with the first question ID
  var questionHistory = []; // Array to store the history of question IDs for the back button
  var userAnswers = {}; // Store user's answer for each question
  var requiredEvidence = new Set(); // Use a Set to store unique required evidence IDs
  var all_questions;
  var all_questions_en;
  var all_evidences;
  var all_evidences_en;
  var faq;
  var faq_en;

  //hide the form buttons when its necessary
  function hideFormBtns() {
    $("#nextQuestion").hide();
    $("#backButton").hide();
  }

  //Once the form begins, the questions' data are fetched.
  function getQuestions() {
    return fetch("question-utils/all-questions.json")
      .then((response) => response.json())
      .then((data) => {
        all_questions = data; // data is the whole object {"name": ..., "questions": [...]}

        // Fetch the second JSON file
        return fetch("question-utils/all-questions-en.json")
          .then((response) => response.json())
          .then((dataEn) => {
            all_questions_en = dataEn;
          })
          .catch((error) => {
            console.error("Failed to fetch all-questions-en.json:", error);
            const errorMessage = document.createElement("div");
            errorMessage.textContent =
              "Error: Failed to fetch all-questions-en.json.";
            $(".question-container").html(errorMessage);
            hideFormBtns();
          });
      })
      .catch((error) => {
        console.error("Failed to fetch all-questions:", error);
        const errorMessage = document.createElement("div");
        errorMessage.textContent = "Error: Failed to fetch all-questions.json.";
        $(".question-container").html(errorMessage);
        hideFormBtns();
      });
  }

  //Once the form begins, the evidences' data are fetched.
  function getEvidences() {
    return fetch("question-utils/cpsv.json")
      .then((response) => response.json())
      .then((data) => {
        all_evidences = data; // data is the whole object

        // Fetch the second JSON file
        return fetch("question-utils/cpsv-en.json")
          .then((response) => response.json())
          .then((dataEn) => {
            all_evidences_en = dataEn;
          })
          .catch((error) => {
            console.error("Failed to fetch cpsv-en:", error);
            const errorMessage = document.createElement("div");
            errorMessage.textContent = "Error: Failed to fetch cpsv-en.json.";
            $(".question-container").html(errorMessage);
            hideFormBtns();
          });
      })
      .catch((error) => {
        console.error("Failed to fetch cpsv:", error);
        const errorMessage = document.createElement("div");
        errorMessage.textContent = "Error: Failed to fetch cpsv.json.";
        $(".question-container").html(errorMessage);
        hideFormBtns();
      });
  }

  //Once the form begins, the faqs' data is fetched.
  function getFaq() {
    return fetch("question-utils/faq.json")
      .then((response) => response.json())
      .then((data) => {
        faq = data;
        // Fetch the second JSON file
        return fetch("question-utils/faq-en.json")
          .then((response) => response.json())
          .then((dataEn) => {
            faq_en = dataEn;
          })
          .catch((error) => {
            console.error("Failed to fetch faq-en:", error);
            const errorMessage = document.createElement("div");
            errorMessage.textContent = "Error: Failed to fetch faq-en.json.";
            $(".question-container").html(errorMessage);
          });
      })
      .catch((error) => {
        console.error("Failed to fetch faq:", error);
        const errorMessage = document.createElement("div");
        errorMessage.textContent = "Error: Failed to fetch faq.json.";
        $(".question-container").html(errorMessage);
      });
  }

  // Helper function to find a question by its ID
  function findQuestionById(id) {
    var questionsData =
      currentLanguage === "greek" ? all_questions : all_questions_en;
    if (questionsData && questionsData.questions) {
      return questionsData.questions.find((q) => q.id === id);
    }
    return null;
  }

  // Finds the specific evidence object (e.g., ev1) and appends its name to the list
  function getEvidencesById(evidenceId) {
    var selectedEvidenceData;
    var allEvidenceBlocks =
      currentLanguage === "greek"
        ? all_evidences.PublicService.evidence
        : all_evidences_en.PublicService.evidence;

    if (!allEvidenceBlocks) return;

    // Loop through each evidence group (id: 1, id: 2, etc.)
    for (const evidenceGroup of allEvidenceBlocks) {
      // Find the specific evs item (ev1, ev2) within the group
      const foundEvs = evidenceGroup.evs.find((ev) => ev.id === evidenceId);
      if (foundEvs) {
        selectedEvidenceData = foundEvs; // We found the evs object
        break;
      }
    }

    if (selectedEvidenceData) {
      const evidenceListElement = document.getElementById("evidences");
      const listItem = document.createElement("li");
      // Using 'name' for the final list, as in your old 'retrieveAnswers' logic
      listItem.textContent = selectedEvidenceData.name;
      evidenceListElement.appendChild(listItem);
    } else {
      console.log(`Evidence with ID '${evidenceId}' not found.`);
    }
  }

  function loadFaqs() {
    var faqData = currentLanguage === "greek" ? faq : faq_en;
    if (!faqData) return; // Don't run if faq data isn't loaded

    var faqTitle =
      currentLanguage === "greek"
        ? "Συχνές Ερωτήσεις"
        : "Frequently Asked Questions";

    var faqElement = document.createElement("div");

    faqElement.innerHTML = `
        <div class="govgr-heading-m language-component" data-component="faq" tabIndex="15">
          ${faqTitle}
        </div>
    `;

    var ft = 16;
    faqData.forEach((faqItem) => {
      var faqSection = document.createElement("details");
      faqSection.className = "govgr-accordion__section";
      faqSection.tabIndex = ft;

      faqSection.innerHTML = `
        <summary class="govgr-accordion__section-summary">
          <h2 class="govgr-accordion__section-heading">
            <span class="govgr-accordion__section-button">
              ${faqItem.question}
            </span>
          </h2>
        </summary>
        <div class="govgr-accordion__section-content">
          <p class="govgr-body">
          ${convertURLsToLinks(faqItem.answer)}
          </p>
        </div>
      `;

      faqElement.appendChild(faqSection);
      ft++;
    });

    $(".faqContainer").html(faqElement);
  }

  // get the url from faqs and link it
  function convertURLsToLinks(text) {
    if (!text) return "";
    return text.replace(
      /https:\/\/www\.gov\.gr\/[\S]+/g,
      '<a href="$&" target="_blank">' + "myKEPlive" + "</a>" + "."
    );
  }

  //Each time back/next buttons are pressed the form loads a question or end state
  function loadQuestion(questionId, noError) {
    var question = findQuestionById(questionId);

    if (!question) {
      console.error("Question with ID " + questionId + " not found.");
      $(".question-container").html("Error: Question not found.");
      hideFormBtns();
      return;
    }

    // Check if this is an end state
    if (question.type === "end" || !question.possible_answers) {
      const endStateElement = document.createElement("div");

      if (question.id === "end_success") {
        // SUCCESS state
        const titleText =
          currentLanguage === "greek"
            ? "Είστε δικαιούχος!"
            : "You are eligible!";
        endStateElement.innerHTML = `<h1 class='answer'>${titleText}</h1>`;
        endStateElement.innerHTML += `<p>${question.text}</p>`; // Add the success message from JSON

        const evidenceTitle =
          currentLanguage === "greek"
            ? "<br /><br /><h5 class='answer'>Τα δικαιολογητικά που πρέπει να προσκομίσετε είναι τα εξής:</h5><br />"
            : "<br /><br /><h5 class='answer'>The documents you need to provide are the following:</h5><br />";
        endStateElement.innerHTML += evidenceTitle;

        const evidenceListElement = document.createElement("ol");
        evidenceListElement.setAttribute("id", "evidences");
        endStateElement.appendChild(evidenceListElement);

        $(".question-container").html(endStateElement);

        // Now populate the list from our Set
        requiredEvidence.forEach((evidenceId) => {
          getEvidencesById(evidenceId);
        });

        loadFaqs();
        $("#faqContainer").show();
      } else {
        // FAILURE state (e.g., end_fail_c1)
        endStateElement.className = "govgr-error-summary"; // Or your preferred error class
        endStateElement.innerHTML = `<h5 class='answer'>${question.text}</h5>`;
        $(".question-container").html(endStateElement);
      }

      hideFormBtns(); // Hide next/back on all end states
      return; // Stop execution
    }

    // --- If it's a regular question ---

    $("#nextQuestion").show();
    // Show back button only if there's history
    if (questionHistory.length > 0) {
      $("#backButton").show();
    } else {
      $("#backButton").hide();
    }

    // Reset button text to default (in case it was "Submit")
    currentLanguage === "greek"
      ? $("#nextQuestion").text("Επόμενο")
      : $("#nextQuestion").text("Next");

    var questionElement = document.createElement("div");

    // Map possible_answers to radio buttons
    const radioOptions = question.possible_answers
      .map(
        (answer) => `
        <div class='govgr-radios__item'>
            <label class='govgr-label govgr-radios__label'>
                ${answer.text}
                <input class='govgr-radios__input' type='radio' name='question-option' value='${answer.id}' />
            </label>
        </div>
    `
      )
      .join("");

    if (noError) {
      questionElement.innerHTML = `
                <div class='govgr-field'>
                    <fieldset class='govgr-fieldset' aria-describedby='radio-country'>
                        <legend role='heading' aria-level='1' class='govgr-fieldset__legend govgr-heading-l'>
                            ${question.text}
                        </legend>
                        <div class='govgr-radios' id='radios-${questionId}'>
                            <ul>
                                ${radioOptions}
                            </ul>
                        </div>
                    </fieldset>
                </div>
            `;
    } else {
      // With error message
      questionElement.innerHTML = `
            <div class='govgr-field govgr-field__error' id='$id-error'>
            <legend role='heading' aria-level='1' class='govgr-fieldset__legend govgr-heading-l'>
                    ${question.text}
                </legend>
                <fieldset class='govgr-fieldset' aria-describedby='radio-error'>
                    <legend  class='govgr-fieldset__legend govgr-heading-m language-component' data-component='chooseAnswer'>
                        Επιλέξτε την απάντησή σας
                    </legend>
                    <p class='govgr-hint language-component' data-component='oneAnswer'>Μπορείτε να επιλέξετε μόνο μία επιλογή.</p>
                    <div class='govgr-radios id='radios-${questionId}'>
                        <p class='govgr-error-message'>
                            <span class='govgr-visually-hidden language-component' data-component='errorAn'>Λάθος:</span>
                            <span class='language-component' data-component='choose'>Πρέπει να επιλέξετε μια απάντηση</span>
                        </p>
                        
                        ${radioOptions}
                    </div>
                </fieldset>
            </div>
        `;

      if (currentLanguage === "english") {
        var components = Array.from(
          questionElement.querySelectorAll(".language-component")
        );
        components.slice(-4).forEach(function (component) {
          var componentName = component.dataset.component;
          if (
            languageContent &&
            languageContent[currentLanguage] &&
            languageContent[currentLanguage][componentName]
          ) {
            component.textContent =
              languageContent[currentLanguage][componentName];
          }
        });
      }
    }

    $(".question-container").html(questionElement);

    // Re-check the user's previous answer if it exists
    var previousAnswerId = userAnswers[questionId];
    if (previousAnswerId) {
      $('input[name="question-option"][value="' + previousAnswerId + '"]').prop(
        "checked",
        true
      );
    }
  }

  $("#startBtn").click(function () {
    $("#intro").html("");
    $("#languageBtn").hide();
    $("#questions-btns").show();
  });

  $("#nextQuestion").click(function () {
    var selectedAnswerId = $('input[name="question-option"]:checked').val();

    if (selectedAnswerId) {
      // Valid answer selected
      var question = findQuestionById(currentQuestionId);
      var chosenAnswer = question.possible_answers.find(
        (ans) => ans.id === selectedAnswerId
      );

      if (!chosenAnswer) {
        console.error("Chosen answer object not found!");
        return;
      }

      // Store history for back button
      questionHistory.push(currentQuestionId);
      // Store the answer
      userAnswers[currentQuestionId] = selectedAnswerId;

      // Add any related evidence to our Set
      if (chosenAnswer.related_evidence) {
        chosenAnswer.related_evidence.forEach((ev) =>
          requiredEvidence.add(ev.evidence_id)
        );
      }

      // Get next step
      var nextQuestionId = chosenAnswer.next_step;
      currentQuestionId = nextQuestionId;

      // Load the next question or end state
      loadQuestion(currentQuestionId, true);
    } else {
      // No answer selected, show error
      loadQuestion(currentQuestionId, false);
    }
  });

  $("#backButton").click(function () {
    if (questionHistory.length > 0) {
      // Get the ID of the question we are *currently* on
      var currentQ = findQuestionById(currentQuestionId);
      // Get the ID of the question we *came from*
      var previousQuestionId = questionHistory.pop();

      // Find the answer that led *from* the previous question *to* the current one
      var answerIdThatLedHere = userAnswers[previousQuestionId];
      if (answerIdThatLedHere) {
        var prevQ = findQuestionById(previousQuestionId);
        if (prevQ && prevQ.possible_answers) {
          var answerObj = prevQ.possible_answers.find(
            (a) => a.id === answerIdThatLedHere
          );

          // If that answer added evidence, remove it from our Set
          if (answerObj && answerObj.related_evidence) {
            answerObj.related_evidence.forEach((ev) =>
              requiredEvidence.delete(ev.evidence_id)
            );
          }
        }
      }

      currentQuestionId = previousQuestionId;
      loadQuestion(currentQuestionId, true); // Load the previous question
    }
  });

  $("#languageBtn").click(function () {
    toggleLanguage(); // Assumes this function updates 'currentLanguage'
    loadFaqs();

    // Reload the current question/end state in the new language
    if (currentQuestionId) {
      loadQuestion(currentQuestionId, true);
    }
  });

  $("#questions-btns").hide();

  // Get all questions
  getQuestions().then(() => {
    // Get all evidences
    getEvidences().then(() => {
      // Get all faqs
      getFaq().then(() => {
        // Code inside this block executes only after all data is fetched
        // load faqs and the first question on page load
        loadFaqs();
        $("#faqContainer").show();
        loadQuestion(currentQuestionId, true); // Load the first question
      });
    });
  });
});