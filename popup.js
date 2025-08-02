document.getElementById('readBtn').disabled = true;
let pdfTextByPage = [];
let currentUtterance = null;
let currentPage = 0;
let isPaused = false;

// Load PDF
document.getElementById('fileInput').addEventListener('change', async function (e) {
  const file = e.target.files[0];
  if (!file) return;

  const fileReader = new FileReader();
  fileReader.onload = async function () {
    const typedarray = new Uint8Array(this.result);
    const pdf = await pdfjsLib.getDocument({ data: typedarray }).promise;
    pdfTextByPage = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const strings = content.items.map(item => item.str);
      pdfTextByPage.push(strings.join(' '));
    }

    document.getElementById('readBtn').disabled = false;
    alert(`PDF loaded! ${pdf.numPages} pages. Click "Read Aloud" to start.`);
  };
  fileReader.readAsArrayBuffer(file);
});

// Speak a page
function speakPage(index) {
  if (index < 0 || index >= pdfTextByPage.length) return;
  currentPage = index;
  currentUtterance = new SpeechSynthesisUtterance(pdfTextByPage[currentPage]);
  currentUtterance.lang = 'en-US';
const rate = parseFloat(document.getElementById('speedSelect').value);
currentUtterance.rate = rate;


  currentUtterance.onend = function () {
    if (!isPaused && currentPage + 1 < pdfTextByPage.length) {
      speakPage(currentPage + 1);
    }
  };

  speechSynthesis.speak(currentUtterance);
}

// Start reading
document.getElementById('readBtn').addEventListener('click', () => {
  if (!pdfTextByPage.length) return;
  speechSynthesis.cancel(); // reset
  isPaused = false;
  speakPage(0);
});

// Pause
document.getElementById('pauseBtn').addEventListener('click', () => {
  speechSynthesis.pause();
  isPaused = true;
});

// Resume
document.getElementById('resumeBtn').addEventListener('click', () => {
  if (isPaused) {
    speechSynthesis.resume();
    isPaused = false;
  }
});

// Stop
document.getElementById('stopBtn').addEventListener('click', () => {
  speechSynthesis.cancel();
  isPaused = false;
});

// Jump to page
document.getElementById('jumpBtn').addEventListener('click', () => {
  const pageInput = parseInt(document.getElementById('pageInput').value);
  if (isNaN(pageInput) || pageInput < 1 || pageInput > pdfTextByPage.length) {
    alert(`Please enter a page number between 1 and ${pdfTextByPage.length}`);
    return;
  }
  speechSynthesis.cancel();
  isPaused = false;
  speakPage(pageInput - 1);
});
