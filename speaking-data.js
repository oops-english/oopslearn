/* Oops! IELTS Speaking question bank.
 * Original practice questions written in the style of the IELTS Speaking test.
 * part1: short interview topics (4 questions each).
 * part2: cue cards; each card carries its linked Part 3 discussion questions,
 *        which are also used for standalone Part 3 practice and the mock test.
 */
(function () {
  "use strict";

  const part1 = [
    { id: "p1-home", topic: "Home & accommodation", topicVi: "Nhà ở", questions: [
      "Do you live in a house or an apartment?",
      "What do you like most about the place where you live?",
      "Is there anything you would like to change about your home?",
      "Do you think you will live in the same place in the future? Why or why not?"
    ]},
    { id: "p1-study", topic: "Work or studies", topicVi: "Công việc / học tập", questions: [
      "Do you work or are you a student?",
      "Why did you choose that subject or job?",
      "What is the most interesting part of your studies or work?",
      "What would you like to do after you finish your studies?"
    ]},
    { id: "p1-hometown", topic: "Hometown", topicVi: "Quê hương", questions: [
      "Where is your hometown?",
      "What is your hometown famous for?",
      "Has your hometown changed much since you were a child?",
      "Would you recommend your hometown to tourists? Why?"
    ]},
    { id: "p1-music", topic: "Music", topicVi: "Âm nhạc", questions: [
      "What kind of music do you enjoy?",
      "When do you usually listen to music?",
      "Did you learn to play a musical instrument as a child?",
      "Has your taste in music changed as you have got older?"
    ]},
    { id: "p1-weather", topic: "Weather & seasons", topicVi: "Thời tiết", questions: [
      "What is the weather usually like where you live?",
      "Which season do you like best? Why?",
      "Does the weather ever affect your mood?",
      "Do you check the weather forecast before going out?"
    ]},
    { id: "p1-food", topic: "Food & cooking", topicVi: "Ẩm thực", questions: [
      "What is your favourite food?",
      "Do you prefer eating at home or eating out?",
      "Can you cook? What can you make?",
      "Is there any food you disliked as a child but enjoy now?"
    ]},
    { id: "p1-phone", topic: "Mobile phones", topicVi: "Điện thoại", questions: [
      "How often do you use your mobile phone?",
      "What do you mainly use your phone for?",
      "Could you live without your phone for a week?",
      "Do you think young people spend too much time on their phones?"
    ]},
    { id: "p1-reading", topic: "Reading", topicVi: "Đọc sách", questions: [
      "Do you enjoy reading?",
      "Do you prefer paper books or e-books?",
      "What did you like to read when you were a child?",
      "Is there a book you would like to read again?"
    ]},
    { id: "p1-transport", topic: "Transport", topicVi: "Giao thông", questions: [
      "How do you usually get to school or work?",
      "Is public transport convenient where you live?",
      "Do you prefer travelling by bus or by motorbike? Why?",
      "How do you think transport in your city will change in the future?"
    ]},
    { id: "p1-weekend", topic: "Weekends & free time", topicVi: "Cuối tuần", questions: [
      "What do you usually do at the weekend?",
      "Do you prefer relaxing or being busy at the weekend?",
      "What did you do last weekend?",
      "Is there anything new you would like to try in your free time?"
    ]}
  ];

  const part2 = [
    { id: "p2-person", topic: "A person who inspired you", topicVi: "Người truyền cảm hứng",
      cue: "Describe a person who has inspired you.",
      bullets: ["who this person is", "how you know them", "what they have done", "and explain why they inspire you"],
      part3Theme: "Role models", part3: [
        "What kinds of people do young people look up to nowadays?",
        "Do you think celebrities have a responsibility to be good role models?",
        "How can parents be good role models for their children?",
        "Are role models more important for children or for adults? Why?"
      ]},
    { id: "p2-place", topic: "A place you would like to visit", topicVi: "Nơi muốn đến",
      cue: "Describe a place you would like to visit in the future.",
      bullets: ["where it is", "how you learned about it", "what you would do there", "and explain why you want to go there"],
      part3Theme: "Tourism", part3: [
        "Why do people enjoy travelling to other countries?",
        "What are the advantages and disadvantages of tourism for local communities?",
        "Do you think travel will become more or less popular in the future?",
        "Should famous historical sites limit the number of visitors?"
      ]},
    { id: "p2-skill", topic: "A skill you learned", topicVi: "Kỹ năng đã học",
      cue: "Describe a skill you learned that you think is useful.",
      bullets: ["what the skill is", "when and how you learned it", "how difficult it was to learn", "and explain why it is useful"],
      part3Theme: "Learning skills", part3: [
        "Which skills do you think are most important for young people today?",
        "Is it better to learn a skill from a teacher or by yourself online?",
        "Do schools teach enough practical skills?",
        "How has technology changed the way people learn new skills?"
      ]},
    { id: "p2-event", topic: "A memorable celebration", topicVi: "Lễ kỷ niệm đáng nhớ",
      cue: "Describe a celebration or special event you enjoyed.",
      bullets: ["what the event was", "when and where it took place", "who you were with", "and explain why it was memorable"],
      part3Theme: "Festivals & traditions", part3: [
        "Why are traditional festivals important to a country?",
        "How have the ways people celebrate changed in recent years?",
        "Do you think festivals have become too commercial?",
        "Should young people learn about traditional customs at school?"
      ]},
    { id: "p2-object", topic: "A useful object", topicVi: "Đồ vật hữu ích",
      cue: "Describe an object you own that is important to you.",
      bullets: ["what the object is", "how you got it", "how often you use it", "and explain why it is important to you"],
      part3Theme: "Possessions & consumerism", part3: [
        "Why do some people like to buy so many things?",
        "Do you think people today are more materialistic than in the past?",
        "How does advertising influence what people buy?",
        "Is it better to repair old things or buy new ones?"
      ]},
    { id: "p2-book", topic: "A book or film", topicVi: "Sách hoặc phim",
      cue: "Describe a book you read or a film you watched that you enjoyed.",
      bullets: ["what it was", "when you read or watched it", "what it was about", "and explain why you enjoyed it"],
      part3Theme: "Media & entertainment", part3: [
        "Why do some people prefer films to books?",
        "Do you think films based on books are usually as good as the original?",
        "How has streaming changed the way people watch films?",
        "Should the government control what is shown in films?"
      ]},
    { id: "p2-decision", topic: "A difficult decision", topicVi: "Quyết định khó khăn",
      cue: "Describe a time when you had to make a difficult decision.",
      bullets: ["what the decision was", "when you made it", "what options you had", "and explain how you felt about the result"],
      part3Theme: "Decision-making", part3: [
        "At what age should young people be allowed to make important decisions?",
        "Do people make better decisions alone or in a group?",
        "Why do some people find it hard to make decisions?",
        "Should parents make career decisions for their children?"
      ]},
    { id: "p2-environment", topic: "Helping the environment", topicVi: "Bảo vệ môi trường",
      cue: "Describe something you do to help protect the environment.",
      bullets: ["what you do", "when you started doing it", "how easy or difficult it is", "and explain why you think it is important"],
      part3Theme: "The environment", part3: [
        "What are the biggest environmental problems in your country?",
        "Is protecting the environment the responsibility of individuals or governments?",
        "How can schools encourage students to care about the environment?",
        "Do you think people will change their habits to protect the planet?"
      ]}
  ];

  window.OOPS_SPEAKING = {
    part1,
    part2,
    limits: {
      // Seconds. Recording stops automatically at maxSeconds.
      part1: { maxSeconds: 60, prepSeconds: 0 },
      part2: { maxSeconds: 120, prepSeconds: 60 },
      part3: { maxSeconds: 90, prepSeconds: 0 }
    },
    findPart1: id => part1.find(t => t.id === id) || null,
    findPart2: id => part2.find(t => t.id === id) || null,
    cueText: card => card.cue + "\nYou should say:\n- " + card.bullets.join("\n- ")
  };
})();
