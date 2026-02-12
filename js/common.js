console.log("COMMON.JS LOADED");

const mount = document.querySelector("[data-navbar]");

if (mount) {
  mount.innerHTML = `
    <nav>
      <a href="index.html">Beranda</a>
      <a href="learning-path.html">Learning Path</a>
      <a href="geometry-viewer.html">3D Viewer</a>
      <a href="quiz.html">Quiz</a>
      <a href="calculator.html">Calculator</a>
    </nav>
  `;
}
