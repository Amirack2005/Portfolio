let progress = document.getElementById("progress");
let song = document.getElementById("song");
let ctrlIcon = document.getElementById("ctrl-icon");

song.onloadedmetadata = function() {
  progress.max = song.duration;
  progress.value = song.currentTime;
}

function playPause() {
  if (song.paused) {
    song.play();
    ctrlIcon.innerHTML = '<svg class="svg-inline--fa fa-pause" id="ctrl-icon" data-prefix="fas" data-icon="pause" role="img" viewBox="0 0 384 512" aria-hidden="true" data-fa-i2svg=""><path fill="currentColor" d="M48 32C21.5 32 0 53.5 0 80L0 432c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48L48 32zm224 0c-26.5 0-48 21.5-48 48l0 352c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48l-64 0z"></path></svg>';
  } else {
    song.pause();
    ctrlIcon.innerHTML = '<svg class="svg-inline--fa fa-play" id="ctrl-icon" data-prefix="fas" data-icon="play" role="img" viewBox="0 0 448 512" aria-hidden="true" data-fa-i2svg=""><path fill="currentColor" d="M91.2 36.9c-12.4-6.8-27.4-6.5-39.6 .7S32 57.9 32 72l0 368c0 14.1 7.5 27.2 19.6 34.4s27.2 7.5 39.6 .7l336-184c12.8-7 20.8-20.5 20.8-35.1s-8-28.1-20.8-35.1l-336-184z"></path></svg>';
  }
}

setInterval(() => {
  progress.value = song.currentTime;
}, 500)

progress.onchange = function () {
  song.currentTime = progress.value;
}