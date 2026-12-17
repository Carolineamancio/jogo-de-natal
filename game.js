const suspects = ["Nina", "Bento", "Lúcia"];

const locations = {
  "praça": {
    kicker: "Praça Central",
    title: "O pedestal vazio",
    text: "O sino deveria estar sobre o pedestal do carvalho. Em seu lugar, há apenas uma fita verde presa pela neve e marcas pequenas na terra.",
    choices: [
      {
        text: "Examinar as marcas no chão",
        action: "marcas"
      },
      {
        text: "Interrogar Nina, a ajudante do Papai Noel",
        action: "nina"
      }
    ]
  },
  "oficina": {
    kicker: "Oficina dos Duendes",
    title: "Ferramentas silenciosas",
    text: "Caixas de brinquedos cobrem o piso. Nina organiza pergaminhos perto da porta dos fundos, mas evita olhar para uma prateleira alta.",
    choices: [
      {
        text: "Procurar na prateleira",
        action: "prateleira"
      },
      {
        text: "Perguntar a Nina sobre a fita verde",
        action: "nina_fita"
      }
    ]
  },
  "padaria": {
    kicker: "Padaria de Noelândia",
    title: "Cheiro de especiarias",
    text: "Bento fecha a porta da cozinha ao vê-lo chegar. Na bancada há migalhas, farinha e um jornal aberto na página do sino.",
    choices: [
      {
        text: "Examinar o jornal",
        action: "jornal"
      },
      {
        text: "Perguntar a Bento o que viu",
        action: "bento"
      }
    ]
  },
  "biblioteca": {
    kicker: "Biblioteca da Vila",
    title: "Arquivos esquecidos",
    text: "Lúcia está recolocando mapas. O volume \"Sinos e Celebrações\" está aberto sobre a mesa, com uma página marcada.",
    choices: [
      {
        text: "Ler a página marcada",
        action: "livro"
      },
      {
        text: "Perguntar a Lúcia sobre a noite",
        action: "lucia"
      }
    ]
  }
};

const evidenceDefinitions = {
  marcas: {
    title: "Marcas de sapatilha",
    text: "As marcas são pequenas e formam um caminho para a oficina."
  },
  nina: {
    title: "Nina inquieta",
    text: "Nina afirma não ter visto o sino, mas sabe que ele tem uma rachadura."
  },
  prateleira: {
    title: "Tecido verde",
    text: "Atrás das caixas há um pedaço da mesma fita da praça."
  },
  nina_fita: {
    title: "Fita da oficina",
    text: "Nina diz que a fita é \"das caixas de arquivo\", mas não explica por quê."
  },
  jornal: {
    title: "Anúncio antigo",
    text: "O jornal fala de um sino que só podia ser tocado por alguém da oficina."
  },
  bento: {
    title: "Relato de Bento",
    text: "Bento viu uma figura pequena na oficina pouco antes do sino desaparecer."
  },
  livro: {
    title: "A lei do sino",
    text: "Uma nota diz que o sino guarda uma mensagem secreta revelada ao tocar três vezes."
  },
  lucia: {
    title: "Relato de Lúcia",
    text: "Lúcia ouviu o sino tocar uma vez na oficina por volta das 22h."
  }
};

const storyState = {
  evidence: new Set(),
  questioned: new Set(),
  minutes: 0,
  currentLocation: "praça"
};

const startScreen = document.querySelector("#start-screen");
const gameScreen = document.querySelector("#game-screen");
const endingScreen = document.querySelector("#ending-screen");
const clock = document.querySelector("#clock");
const storyText = document.querySelector("#story-text");
const choices = document.querySelector("#choices");
const evidenceList = document.querySelector("#evidence-list");
const accuseButton = document.querySelector("#accuse-button");
const modal = document.querySelector("#accusation-modal");

function startGame() {
  startScreen.hidden = true;
  endingScreen.hidden = true;
  gameScreen.hidden = false;
  renderLocation(storyState.currentLocation);
  renderEvidence();
  renderSuspects();
}

function resetGame() {
  storyState.evidence.clear();
  storyState.questioned.clear();
  storyState.minutes = 0;
  storyState.currentLocation = "praça";
  modal.hidden = true;
  startScreen.hidden = false;
  gameScreen.hidden = true;
  endingScreen.hidden = true;
  document.querySelectorAll(".location-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.location === "praça");
  });
  renderEvidence();
  renderSuspects();
}

function renderLocation(locationKey) {
  const location = locations[locationKey];
  storyState.currentLocation = locationKey;
  document.querySelector("#location-kicker").textContent = location.kicker;
  document.querySelector("#location-title").textContent = location.title;
  storyText.textContent = location.text;
  choices.innerHTML = "";

  location.choices.forEach((choice) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice-button";
    button.textContent = choice.text;
    button.addEventListener("click", () => performAction(choice.action));
    choices.appendChild(button);
  });

  document.querySelectorAll(".location-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.location === locationKey);
  });
}

function performAction(action) {
  const actionMap = {
    marcas: ["marcas", "As marcas levam em linha reta até a oficina dos duendes."],
    nina: ["nina", "Nina: “O sino está velho. Eu só queria impedi-lo de quebrar na cerimônia.” Ela conta isso rápido demais."],
    prateleira: ["prateleira", "Entre as caixas, você encontra um pedaço de fita verde usado para amarrar as caixas da praça."],
    nina_fita: ["nina_fita", "Nina: “É da oficina, sim. Mas não tire conclusões só por causa disso.”"],
    jornal: ["jornal", "O anúncio menciona que Nina escreveu no quadro da oficina: “Silencioso esta noite, seguro pela manhã”."],
    bento: ["bento", "Bento: “Vi Nina sair do caminho dos fundos carregando algo pesado coberto por uma capa.”"],
    livro: ["livro", "A nota revela que Nina é responsável pela manutenção dos objetos antigos da vila."],
    lucia: ["lucia", "Lúcia: “Ouvi três batidas ritmadas na oficina. Parecia alguém testando o sino.”"]
  };

  if (!actionMap[action]) return;
  const [evidenceKey, resultText] = actionMap[action];
  storyText.textContent = resultText;
  storyState.evidence.add(evidenceKey);
  if (["nina", "nina_fita", "bento", "lucia"].includes(action)) {
    const suspect = action === "bento" ? "Bento" : action === "lucia" ? "Lúcia" : "Nina";
    storyState.questioned.add(suspect);
  }

  storyState.minutes += 15;
  updateClock();
  renderEvidence();
  renderSuspects();
}

function updateClock() {
  const totalMinutes = 23 * 60 + 0 - storyState.minutes;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  clock.textContent = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;

  if (totalMinutes <= 0) {
    showEnding(false);
  }
}

function renderEvidence() {
  evidenceList.innerHTML = "";
  if (storyState.evidence.size === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Nenhuma pista ainda.";
    evidenceList.appendChild(empty);
  } else {
    storyState.evidence.forEach((key) => {
      const evidence = evidenceDefinitions[key];
      const item = document.createElement("p");
      item.className = "evidence-item";
      item.innerHTML = `<strong>${evidence.title}</strong><br>${evidence.text}`;
      evidenceList.appendChild(item);
    });
  }
  accuseButton.disabled = storyState.evidence.size < 3;
}

function renderSuspects() {
  const container = document.querySelector("#suspect-status");
  container.innerHTML = "";
  suspects.forEach((suspect) => {
    const item = document.createElement("p");
    item.className = "suspect-name";
    if (storyState.questioned.has(suspect)) item.classList.add("questioned");
    item.textContent = suspect;
    container.appendChild(item);
  });
}

function openAccusation() {
  const options = document.querySelector("#accusation-options");
  options.innerHTML = "";
  suspects.forEach((suspect) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = suspect;
    button.addEventListener("click", () => {
      modal.hidden = true;
      showEnding(suspect === "Nina");
    });
    options.appendChild(button);
  });
  modal.hidden = false;
}

function showEnding(success) {
  gameScreen.hidden = true;
  endingScreen.hidden = false;
  const title = document.querySelector("#ending-title");
  const text = document.querySelector("#ending-text");

  if (success) {
    const complete = ["prateleira", "nina", "bento", "livro"].every((key) => storyState.evidence.has(key));
    title.textContent = complete ? "O sino fala a verdade" : "Caso resolvido";
    text.textContent = complete
      ? "Nina confessa: escondeu o sino na oficina porque ouviu uma rachadura e temia que ele caísse durante a cerimônia. Ela queria protegê-lo, mas a vila ainda precisava saber. Nina e os outros duendes consertam o sino a tempo, e a mensagem secreta ecoa pela praça."
      : "Nina confessou ter escondido o sino na oficina para protegê-lo de uma rachadura. Houve uma explicação feliz, mas parte da vila ficará pensando no que poderia ter sido investigado melhor.";
  } else {
    title.textContent = "A noite termina em silêncio";
    text.textContent = "Sua acusação estava errada e o sino não foi encontrado antes da meia-noite. Noelândia comemora sem a tradição de seu sino — mas Nina retorna no dia seguinte com o sino escondido na oficina.";
  }
}

document.querySelector("#start-button").addEventListener("click", startGame);
document.querySelector("#reset-button").addEventListener("click", resetGame);
document.querySelector("#play-again-button").addEventListener("click", resetGame);
document.querySelector("#close-modal").addEventListener("click", () => {
  modal.hidden = true;
});
accuseButton.addEventListener("click", openAccusation);

document.querySelectorAll(".location-button").forEach((button) => {
  button.addEventListener("click", () => renderLocation(button.dataset.location));
});

renderEvidence();
renderSuspects();
