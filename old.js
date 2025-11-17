// DOM Elements //
const timeline = document.getElementById('timeline');
const audio = document.getElementById('audio');
const loop = document.getElementById('loop');
const time = document.getElementById('time');
// Handlers //
const leftHandler = document.getElementById('leftHandler');
const rightHandler = document.getElementById('rightHandler');
const middleHandler = document.getElementById('middleHandler');

//
const timelineHandler = document.getElementById('timelineHandler');
const moveLoopHandler = document.getElementById('moveLoopHandler');

const fileNameDisplay = document.getElementById('fileName');
const fileExtDisplay = document.getElementById('fileExtension');

// WaveSurfer.js //
// DOM //
const waveContainer = document.getElementById('container');
const waveform = document.getElementById('waveform');

// Control Buttons //
const playPauseBtn = document.getElementById('playPauseBtn');
const loopOnOffBtn = document.getElementById('loopOnOff');
const stopBtn = document.getElementById('stopBtn');

const butttons = [playPauseBtn, stopBtn, loopOnOffBtn];
const spinner = document.getElementById('loader');
// Main WaveSurfer.js //
let wavesurfer;
let currentLoopStartTime; // ??? //
const fileUploadInput = document.getElementById('fileUpload');
fileUploadInput.addEventListener('change', function () {
    spinner.classList.remove('hidden'); //

    const audioFile = this.files[0];
    console.log(audioFile);
    // titleDisplay.textContent = audioFile.name;

    const audioFileUrl = URL.createObjectURL(audioFile);


    // let audioDuration;

    
    

        

        [20, 30, 40, 50].forEach(sec => {
            waveform.style.position = 'relative';
            const px = secondsToPixels(sec);
            const marker = document.createElement('div');
            marker.style.position = 'absolute';
            marker.style.left = px + 'px';
            marker.style.width = '2px';
            marker.style.top = 0;
            marker.style.bottom = 0;
            marker.style.background = 'blue';
            waveform.appendChild(marker);
        });

        // createTimeMarkers(duration, domPixelsPerSec);
    });


function drawMarkerAt(second) {
    waveform.style.position = 'relative';
    const px = second * (waveform.scrollWidth / wavesurfer.getDuration());
    console.log({ px }); // Infinity
    const marker = document.createElement('div');
    marker.style.position = 'absolute';
    marker.style.left = px + 'px';
    marker.style.top = 0;
    marker.style.bottom = 0;
    marker.style.width = '2px';
    marker.style.background = 'blue';
    // marker.style.zIndex = 10;
    waveform.appendChild(marker);
}


// Helper //
function createTimeMarkers(audioDuration, pixelsPerSecond) { // in seconds //
    console.trace('Running');
    let pps = pixelsPerSecond;
    let i;
    for (i = 0; i < audioDuration; i++) {
        const second = document.createElement('span');
        second.textContent = i;
        second.style.display = 'inline-block';
        second.style.width = pps + 'px'; //
        second.style.fontSize = '10px';
        // second.style.border = '1px solid';
        second.style.backgroundColor = 'black';
        second.style.color = 'white';
        second.style.textAlign = 'center';
        second.style.borderLeft = '1px solid red';
        time.appendChild(second);
    }

    audio.style.width = (i * pps) + 'px';
    time.style.width = audio.getBoundingClientRect().width + 'px';
    waveform.style.width = time.getBoundingClientRect().width + 'px';
}

//

// ******************** APP DATA ******************** //

// Loop Size, Loop Position and Mouse Position Data //
let initialLoopLeftPosition;
let initialLoopRightPosition;
let initialLoopWidth;
let initialMousePositionRelToLoopLeft;
let initialMousePositionRelToLoopRight;
let audioPosition = audio.getBoundingClientRect().left;
let timelinePosition = timeline.getBoundingClientRect().left;



// MAIN //

// Events //
leftHandler.addEventListener('pointerdown', function (e) {
    e.stopPropagation();
    e.target.setPointerCapture(e.pointerId);

    initialLoopLeftPosition = parseFloat(getComputedStyle(loop).left);
    initialLoopWidth = parseFloat(getComputedStyle(loop).width);
    initialMousePositionRelToLoopLeft = e.pageX - initialLoopLeftPosition;

    leftHandler.addEventListener('pointermove', setLoopStart);
});

function setLoopStart(e) {
    e.stopPropagation();
    loop.style.left = (e.pageX - initialMousePositionRelToLoopLeft) + 'px';
    loop.style.width = initialLoopWidth + (initialLoopLeftPosition - (e.pageX)) + initialMousePositionRelToLoopLeft + 'px';
}

leftHandler.addEventListener('pointerup', function (e) {
    e.stopPropagation();
    leftHandler.removeEventListener('pointermove', setLoopStart);
});

rightHandler.addEventListener('pointerdown', function (e) {
    e.stopPropagation();
    e.target.setPointerCapture(e.pointerId);

    initialLoopLeftPosition = loop.getBoundingClientRect().left;
    initialLoopWidth = loop.getBoundingClientRect().width;
    initialLoopRightPosition = loop.getBoundingClientRect().right;
    initialMousePositionRelToLoopRight = e.pageX - initialLoopRightPosition;

    rightHandler.addEventListener('pointermove', setLoopEnd);
});

function setLoopEnd(e) {
    e.stopPropagation();
    loop.style.width = (e.pageX - initialLoopLeftPosition - initialMousePositionRelToLoopRight) + 'px';
}

rightHandler.addEventListener('pointerup', function (e) {
    e.stopPropagation();
    rightHandler.removeEventListener('pointermove', setLoopEnd);
});

middleHandler.addEventListener('pointerdown', function (e) {
    e.stopPropagation();
    e.target.setPointerCapture(e.pointerId);

    initialLoopLeftPosition = parseFloat(getComputedStyle(loop).left);
    initialLoopWidth = parseFloat(getComputedStyle(loop).width);
    initialMousePositionRelToLoopLeft = e.pageX - initialLoopLeftPosition;

    middleHandler.addEventListener('pointermove', moveLoop);
});

function moveLoop(e) {
    e.stopPropagation();
    loop.style.left = ((e.pageX)/** + timeline.scrollLeft */ - initialMousePositionRelToLoopLeft) + 'px'; // √

    if (loop.getBoundingClientRect().left <= audio.getBoundingClientRect().left) {
        console.log('START');
        loop.style.left = 0;
    }

    if ((loop.getBoundingClientRect().left + loop.getBoundingClientRect().width) >= audio.getBoundingClientRect().right) {
        console.log('END');
        loop.style.left = (audio.getBoundingClientRect().width - loop.getBoundingClientRect().width) + 'px'; // √
    }

    moveLoopHandler.value = loop.getBoundingClientRect().left + timeline.scrollLeft; // √ //
}

middleHandler.addEventListener('pointerup', function (e) {
    e.stopPropagation();
    middleHandler.removeEventListener('pointermove', moveLoop);
});

audio.addEventListener('dblclick', function (e) {
    loop.style.left = e.pageX - audioPosition + timeline.scrollLeft - (loop.getBoundingClientRect().width / 2) + 'px';
});

//

[leftHandler, rightHandler, middleHandler].forEach(function (handler) {
    handler.addEventListener('click', function (e) {
        e.stopPropagation();
    });
});

// ******************** MAIN LOOPING FUNCTIONALITY ******************** //

// let currentLoopStartTime;
let currentLoopEndTime;
let intervalID;

function repeat() {
    currentLoopStartTime = (loop.getBoundingClientRect().left + timeline.scrollLeft) / 50;
    const currentLoopEnd = (currentLoopStartTime + (loop.getBoundingClientRect().width / 50)); //
    // console.log('currentLoopEnd', currentLoopEnd);
    let currentTime = wavesurfer.getCurrentTime();
    // console.log('currentTime', currentTime);

    // Old Code //
    // if (currentTime > currentLoopEnd) {
    //     console.log('currentTime: ', currentTime);
    //     // wavesurfer.pause();
    //     // wavesurfer.setTime(currentLoopStart);
    //     // wavesurfer.play();
    //     // const targetTime = 30.5;

    //     wavesurfer.once('audioprocess', () => {
    //         const diff = Math.abs(wavesurfer.getCurrentTime() - currentLoopStart);
    //         if (diff > 0.05) wavesurfer.setTime(currentLoopStart + 10);
    //     });

    //     wavesurfer.setTime(currentLoopStart);

    // }
    // let interval = currentLoopEnd - currentLoopStart;
    // console.log('INTERVAL: ', interval);
    // intervalID = setInterval(function() {
    //     wavesurfer.setTime(currentLoopStart);
    // }, interval * 1000);
}

function repeatInterval(pixelsPerSecond) { // √
    // currentLoopStartTime = (loop.getBoundingClientRect().left + timeline.scrollLeft) / 50.6719;
    // currentLoopStartTime = loop.offsetLeft / pixelsPerSecond;
    // let loopDuration = (currentLoopStartTime + (loop.clientWidth / pixelsPerSecond)) - currentLoopStartTime;
    // let loopDuration = (currentLoopStartTime + (loop.getBoundingClientRect().width / pixelsPerSecond)) - currentLoopStartTime;
    const pxPerSec = pixelsPerSecond; // from your real waveform scale
    const loopLeft = loop.offsetLeft;
    const loopWidth = loop.clientWidth;

    const currentLoopStartTime = loopLeft / pxPerSec;
    const loopDuration = loopWidth / pxPerSec;
    const loopEndTime = currentLoopStartTime + loopDuration;
    console.log({ loopEndTime });

    console.log('LOOP DURATION: ', loopDuration, 'seconds');
    intervalID = setInterval(function () {
        console.log('PLAYHEAD IS ON END TIME: ', wavesurfer.getCurrentTime());
        wavesurfer.setTime(currentLoopStartTime);
        console.log('PLAYHEAD IS ON START TIME: ', wavesurfer.getCurrentTime());
    }, loopDuration * 1000); // in ms //
}

function loopAccurate(start, end) {
    console.log('loopAccurate Running');
    console.log('loopAccurate called with:', start, end);

    // Always pause before seeking to ensure precise time alignment
    const wasPlaying = wavesurfer.isPlaying();
    wavesurfer.pause();

    // Small delay ensures backend fully stops before reposition
    setTimeout(() => {
        wavesurfer.setTime(start);

        // Restart and schedule a stop or reset
        wavesurfer.play();

        const duration = (end - start) * 1000; // in ms
        setTimeout(() => {
            loopAccurate(start, end); // recursive loop
        }, duration);
    }, 30); // allow backend state to reset (20–50ms is typical)
}


loop.addEventListener('dblclick', function (e) {
    e.stopPropagation();
    this.classList.toggle('active');
    if (this.classList.contains('active')) {
        console.log('LOOP IS ACTIVE');
        currentLoopStartTime = (loop.getBoundingClientRect().left + timeline.scrollLeft) / 50.6719; //
        currentLoopEndTime = (currentLoopStartTime + (loop.getBoundingClientRect().width / 50.6719)); //
        console.log('currentLoopStart: ', currentLoopStartTime);
        console.log('currentLoopEnd: ', currentLoopEndTime);
        wavesurfer.pause();
        wavesurfer.setTime(currentLoopStartTime);
        // wavesurfer.play();
        console.log('Loop starts on Time: ', wavesurfer.getCurrentTime());
        // wavesurfer.on('timeupdate', repeat); // ??? //
        repeatInterval(); // √
        // loopAccurate(currentLoopStart, currentLoopEnd); // √
    } else {
        console.log('LOOP IS INACTIVE');
        // wavesurfer.un('timeupdate', repeatInterval);
        clearInterval(intervalID);
    }
});

//

// ******************** input[type="range"] Handlers ******************** //

// Scroll Timeline Handler //
timelineHandler.min = 0;
timelineHandler.max = audio.getBoundingClientRect().width;
timelineHandler.step = 1;
timelineHandler.value = 0;
timelineHandler.style.width = timeline.getBoundingClientRect().width + 'px'; //
timelineHandler.addEventListener('input', function () {
    timeline.scroll(this.value, 0);
});

timeline.addEventListener('scroll', function (e) {
    console.log('SCROLLING');
    timelineHandler.value = this.scrollLeft;
    waveContainer.scroll(timeline.scrollLeft, 0);
});

waveContainer.addEventListener('scroll', function (e) {
    console.log('SCROLLING');
    timelineHandler.value = this.scrollLeft;
    timeline.scroll(waveContainer.scrollLeft, 0);
});

// Move Loop Handler //
moveLoopHandler.min = 0;
moveLoopHandler.max = audio.getBoundingClientRect().width;
moveLoopHandler.step = 1;
moveLoopHandler.value = 0;
moveLoopHandler.style.width = timeline.getBoundingClientRect().width + 'px'; //
moveLoopHandler.addEventListener('input', function () {
    if (this.value >= (audio.getBoundingClientRect().width - loop.getBoundingClientRect().width)) {
        console.log('LIMIT');
        this.value = (audio.getBoundingClientRect().width - loop.getBoundingClientRect().width);
        return;
    }

    if (this.value >= (innerWidth + timeline.scrollLeft)) { // √ //
        console.log('OUT OF SIGHT');
        timeline.scroll({
            top: 0,
            left: this.value - 200, // Magic Number //
            behavior: 'smooth'
        });
    }

    loop.style.left = this.value + 'px';

});

