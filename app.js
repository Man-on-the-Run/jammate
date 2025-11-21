// DOM Elements //
const timeline = document.getElementById('timeline');
const audio = document.getElementById('audio');
const loop = document.getElementById('loop');
const time = document.getElementById('time');
// Loop Element Handlers //
const leftHandler = document.getElementById('leftHandler');
const rightHandler = document.getElementById('rightHandler');
const middleHandler = document.getElementById('middleHandler');

// input[type="range"] sliders //
const timelineHandler = document.getElementById('timelineHandler');
const moveLoopHandler = document.getElementById('moveLoopHandler');

const messageDisplay = document.getElementById('message');

// Metadata Display //
const fileNameDisplay = document.getElementById('fileName');
const fileExtDisplay = document.getElementById('fileExtension');

const durationDisplay = document.getElementById('durationDisplay');
const remainingTimeDisplay = document.getElementById('remainingTimeDisplay');

// Waveform Display //
const waveContainer = document.getElementById('container');
const waveform = document.getElementById('waveform');
const canvas = document.getElementById('canvas');

const bookmarksBar = document.getElementById('bookmarks');

// Control Buttons //
const playPauseBtn = document.getElementById('playPauseBtn');
const loopOnOffBtn = document.getElementById('loopOnOff');
const stopBtn = document.getElementById('stopBtn');
const scrollToPlayheadBtn = document.getElementById('scrollToPlayhead');

const butttons = [playPauseBtn, stopBtn, loopOnOffBtn, scrollToPlayheadBtn];
const spinner = document.getElementById('loader');
const playhead = document.getElementById('playhead');


const fileUploadInput = document.getElementById('fileUpload');
let loopOverlay = null;

// --- Global State Variables --- //
let studio = new (window.AudioContext || window.webkitAudioContext)();
console.log('audioCtxTime: ', studio.currentTime);
let sampleRate = 44.100;
let webAudioPlayer = null;
let currentAudioFile; // AudioBuffer //
let previous = false;
let songTime = 0;
playhead.setAttribute('data-songtime', songTime); //
let whenPlayerWasStarted = 0;
let whenPlayerWasPaused = 0;
let pausedAt = 0; // redundant //
let seekingOrPausing = false; // Not useful anymore //
let remainingTime;
let updatePlayheadID = null;
let isAudioPlaying = false;
let loopIsOn = false;
let currentLoopStartTime;
let currentLoopEndTime;
let currentLoopDuration;

let currentAudioFileData = {
    audioFile: null,
    bookmarks: []
};


// ********** APP DATA (for Canvas) ********** //
let pixelsPerSecond = 50;
const samplesPerPixel = sampleRate / pixelsPerSecond;
let totalSamples;
// Calculate total duration in seconds (use floating point for precision)
let durationSeconds;
// Calculate the TOTAL width the canvas *should* be
let totalCanvasWidth;

// Drawing to canvas functions //
/**
 * Scales the canvas to match the device's pixel ratio for crisp rendering on Hi-DPI screens.
 * @param {HTMLCanvasElement} canvas The canvas element to scale.
 * @param {number} intendedWidth The desired CSS width.
 * @param {number} intendedHeight The desired CSS height.
 */
function setupHighDPICanvas(intendedWidth, intendedHeight) { // Not Used //
    const dpr = window.devicePixelRatio || 1;
    // Set the internal canvas buffer size
    canvas.width = intendedWidth * dpr;
    canvas.height = intendedHeight * dpr;
    // Set the CSS size (how big it appears on screen)
    canvas.style.width = intendedWidth + 'px';
    canvas.style.height = intendedHeight + 'px';

    const ctx = canvas.getContext('2d');
    // Scale all subsequent drawing operations by the DPI ratio
    ctx.scale(dpr, dpr);

    // Return the scaled context and dimensions for use in the drawing function
    return { ctx, intendedWidth, intendedHeight };
}

/**
 * Draws an audio waveform to a canvas element.
 * 
 * @param {HTMLCanvasElement} canvas The canvas element to draw on.
 * @param {AudioBuffer} audioBuffer The decoded audio data buffer.
 * @param {number} pixelsPerSecond The fixed zoom level (e.g., 50).
 */
function drawWaveform(canvas, audioBuffer, pixelsPerSecond) {
    // Function that sets canvas width:
    const duration = audioBuffer.length / audioBuffer.sampleRate;
    canvas.width = duration * pixelsPerSecond; // Store this width variable somewhere accessible

    // Function that updates the playhead:
    // const currentTime = /* get current time from audio source */;
    const currentTime = duration;
    const calculatedX = currentTime * pixelsPerSecond;

    // Debug: Check if (calculatedX when currentTime == duration) === canvas.width
    console.log("Expected final X:", canvas.width);
    console.log("Actual final X:", duration * pixelsPerSecond);
    console.log(currentTime == duration === canvas.width); //
    const sampleRate = audioBuffer.sampleRate;
    let durationSeconds = audioBuffer.length / sampleRate;

    // --- Single Source of Truth for Width ---
    // totalCanvasWidth = durationSeconds * pixelsPerSecond;
    // --- FIX IS HERE: Use Math.ceil() to guarantee enough width ---
    const rawWidth = durationSeconds * pixelsPerSecond;
    totalCanvasWidth = Math.ceil(rawWidth); // e.g., 2951.998... becomes 2952
    canvas.width = totalCanvasWidth;
    canvas.style.width = `${totalCanvasWidth}px`; // *** This should fix the 3000px issue *** //

    console.log({ totalCanvasWidth });
    console.log(canvas.width);
    console.log("Expected final X:", canvas.width);
    console.log("Actual final X:", duration * pixelsPerSecond);
    console.log(currentTime == duration === canvas.width); //
    // These MUST be identical, down to the floating point.

    const ctx = canvas.getContext('2d');
    // sampleRate = audioBuffer.sampleRate; // Get the actual sample rate (e.g., 44100)
    const totalSamples = audioBuffer.length;

    // --- 1. Calculate the dynamic width and sync values ---
    durationSeconds = totalSamples / sampleRate;
    canvas.width = durationSeconds * pixelsPerSecond; // Set dynamic canvas width
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;

    // The single source of truth for synchronization:
    const samplesPerPixel = totalSamples / canvasWidth; // This will be sampleRate / pixelsPerSecond

    // Get the audio data (using the first channel)
    const data = audioBuffer.getChannelData(0);
    console.log("Expected final X:", canvas.width);
    console.log("Actual final X:", duration * pixelsPerSecond);
    console.log(currentTime == duration === canvas.width); //

    // --- 2. Drawing Setup ---
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.fillStyle = '#303030'; // Background color
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    ctx.strokeStyle = '#FF7518'; // Waveform line color
    ctx.lineWidth = 1;

    // Start drawing the line graph
    ctx.beginPath();
    // Start in the middle of the canvas height
    ctx.moveTo(0, canvasHeight / 2);

    // --- 3. Iterate through every pixel column of the canvas ---
    for (let x = 0; x < canvasWidth; x++) {
        // Calculate the range of samples that fall into this 1-pixel column
        const startSampleIndex = Math.floor(x * samplesPerPixel);
        const endSampleIndex = Math.floor((x + 1) * samplesPerPixel);

        let minAmplitude = 1.0;
        let maxAmplitude = -1.0;

        // Iterate through those samples to find the peak (min and max amplitude)
        for (let i = startSampleIndex; i < endSampleIndex; i++) {
            const sample = data[i];
            if (sample < minAmplitude) minAmplitude = sample;
            if (sample > maxAmplitude) maxAmplitude = sample;
        }

        // Map the normalized amplitudes (-1.0 to 1.0) to canvas pixel Y coordinates
        // 0 amplitude maps to the middle of the canvas height
        const yMax = ((1 + maxAmplitude) * canvasHeight) / 2;
        const yMin = ((1 + minAmplitude) * canvasHeight) / 2;

        // Draw the vertical line for this pixel column, representing the amplitude range
        ctx.lineTo(x, yMax);
        ctx.lineTo(x, yMin);
    }

    // Finish the path
    ctx.stroke();
    ctx.closePath();
}

// Helper //
function createTimeMarkers(audioDuration) { // in seconds //
    if (previous) {
        time.innerHTML = '';
    }
    console.trace('createTimeMarkers function Running');
    let i;
    for (i = 0; i < audioDuration; i++) {
        const second = document.createElement('span');
        second.textContent = i;
        second.style.display = 'inline-block';
        second.style.width = pixelsPerSecond + 'px'; //
        second.style.fontSize = '10px';
        // second.style.border = '1px solid';
        second.style.backgroundColor = 'black';
        second.style.color = 'white';
        second.style.textAlign = 'center';
        second.style.borderLeft = '1px solid red';
        time.appendChild(second);
    }

    // Dimensions of elements based on audio duration and max Values for Sliders //
    // These are all Globals //
    audio.style.width = (i * pixelsPerSecond) + 'px';
    time.style.width = audio.getBoundingClientRect().width + 'px';
    waveform.style.width = time.getBoundingClientRect().width + 'px';
    canvas.style.width = waveform.getBoundingClientRect().width + 'px';
    // totalWaveformTrackWidth = parseInt(getComputedStyle(waveform).width);

    timelineHandler.max = audio.getBoundingClientRect().width;
    timelineHandler.style.width = timeline.getBoundingClientRect().width + 'px'; //
    moveLoopHandler.max = audio.getBoundingClientRect().width;
    moveLoopHandler.style.width = timeline.getBoundingClientRect().width + 'px'; //
    // bookmarksBar.style.width = timeline.getBoundingClientRect().width + 'px'; // ...
    bookmarksBar.style.width = time.getBoundingClientRect().width + 'px'; // ...
    // drawParams = setupHighDPICanvas(canvas.getBoundingClientRect().width, canvas.getBoundingClientRect().height);
    // console.trace({ drawParams });
    // drawWaveform()
    // return drawParams;
}

function createWebAudioPlayer() {
    webAudioPlayer = studio.createBufferSource();
    webAudioPlayer.buffer = currentAudioFile;
    webAudioPlayer.connect(studio.destination);
    webAudioPlayer.addEventListener('ended', function (e) {
        console.log('webAudioPlayer fired the event: ', e.type.toUpperCase());
    });
    // ...
}

function addBookmark(e) {
    if (e.target.classList.contains('bookmark')) {
        // e.target.focus(); // redundant //
        e.stopPropagation();
        return;
    }
    const bookmarkPoint = e.offsetX;
    const bookmark = document.createElement('div');
    bookmark.className = 'bookmark';
    bookmark.style.left = bookmarkPoint + 'px';
    bookmark.contentEditable = true;
    bookmark.textContent = 'Add a bookmark';
    bookmark.dataset.bookmarkPoint = e.offsetX;
    bookmarksBar.appendChild(bookmark);
    this.addEventListener('keyup', function (e) {
        if (e.key === 'Enter') {
            console.log(e.key);
            e.preventDefault();
            document.body.focus();
            this.blur();
            e.target.contentEditable = false;
        }
        e.stopPropagation();
        this.addEventListener('beforeinput', function (e) {
            // Check if the input type is "insertParagraph" (Enter key) or "insertLineBreak" (Shift+Enter)
            if (['insertParagraph', 'insertLineBreak'].includes(e.inputType)) {
                e.preventDefault(); // Cancel the event
                e.stopPropagation(); // Optional: stops the event from propagating to other listeners
            }
        });
        return;
    });
    this.addEventListener('click', function (e) {
        e.stopPropagation();
        if (e.target.className === 'bookmark') {
            console.log(e.target.dataset.bookmarkPoint);
            // TODO: Move the playhead to bookmark //

        }
    });
    this.addEventListener('blur', function (e) {
        // if (e.target.className === 'bookmark') {
        // TODO: Save bookmark(s) //
        currentAudioFileData.audioFile = fileUploadInput.files[0].name;
        currentAudioFileData.bookmarks.push({
            label: e.target.textContent,
            time: Number(e.target.dataset.bookmarkPoint)
        });
        console.log(currentAudioFileData);
        // }
    });
}

async function prepareSetUp(audioFileURL) {
    const response = await fetch(audioFileURL);
    console.log({ response });
    const arrayBuffer = await response.arrayBuffer();
    console.log({ arrayBuffer });
    const audioBuffer = await studio.decodeAudioData(arrayBuffer);
    console.log({ audioBuffer });
    currentAudioFile = audioBuffer; // Global //

    const channelData = await audioBuffer.getChannelData(0); // for drawing the waveform //
    console.log({ channelData });
    const audioDuration = audioBuffer.duration; // Not used  here... //
    // console.log({ audioDuration });
    totalSamples = currentAudioFile.length;
    durationSeconds = totalSamples / sampleRate;
    totalCanvasWidth = durationSeconds * pixelsPerSecond;
    canvas.width = totalCanvasWidth;

    // action //
    const drawParams = null;
    // visuals //
    createTimeMarkers(audioDuration);
    // console.log({ drawParams });
    drawWaveform(canvas, audioBuffer, pixelsPerSecond);

    // ********** Web Audio Stuff ********** //
    return audioBuffer;
}
// ******************** Main Entry Point ******************** //
fileUploadInput.addEventListener('change', function () {
    if (!this.value.length) {
        console.log('Please Select an Audio File');
        return;
    }
    console.log('FAKE FILE PATH: ', this.value);

    if (!previous) {
        previous = true;
    }

    spinner.classList.remove('hidden'); //

    const audioFile = this.files[0];
    console.log({ audioFile });

    // TODO: load bookmarks if any ... //

    const fileMetadata = audioFile.name.split('.');
    fileNameDisplay.textContent = fileMetadata[0];
    fileExtDisplay.textContent = fileMetadata[1];

    console.log("File Metadata loaded");
    console.log({ fileMetadata });

    // ... //

    const audioFileURL = URL.createObjectURL(audioFile);

    const setUpReady = prepareSetUp(audioFileURL);
    setUpReady.then((audioData) => {
        console.log('Promise resolved with: ');
        console.log({ audioData });
        // UI //
        spinner.classList.add('hidden');
        const audioDuration = audioData.duration;
        console.log({ audioDuration });
        durationDisplay.textContent = audioData.duration.toFixed(2);
        remainingTimeDisplay.textContent = audioData.duration.toFixed(2);
        butttons.forEach(function (button) {
            button.disabled = false;
        });
        createWebAudioPlayer(); // ... //
        isAudioPlaying = false;
        // Event Listeners //
        if (previous) {
            playPauseBtn.removeEventListener('click', playOrPause);
            stopBtn.removeEventListener('click', stopAndReturn);
            document.removeEventListener('keyup', togglePlayback);
            bookmarksBar.removeEventListener('dblclick', addBookmark);
        }
        playPauseBtn.addEventListener('click', playOrPause);
        stopBtn.addEventListener('click', stopAndReturn);
        document.addEventListener('keyup', togglePlayback);
        bookmarksBar.addEventListener('dblclick', addBookmark);
        console.trace('async stuff done!');
    });

});

//

// Main //
let playheadPosition = parseInt(getComputedStyle(playhead).left);
console.log({ playheadPosition });
let timeLoopWasTriggered;
let insideTheLoop = false;

// *** MAIN *** //

function updatePlayhead() {
    songTime = whenPlayerWasPaused + studio.currentTime - whenPlayerWasStarted; // Linear //

    if (songTime >= currentAudioFile.duration) {
        console.log('Playhead ended because Audio Ended');
        // Force the elements to the right time //
        playhead.setAttribute('data-songtime', currentAudioFile.duration.toFixed(2));
        remainingTimeDisplay.textContent = '0.00';
        return;
    }
    if (loopIsOn) { // ...
        console.log({currentLoopStartTime});
        currentLoopDuration = currentLoopEndTime - currentLoopStartTime;
        if(songTime >= currentLoopStartTime) {
            console.log('Entered the loop');
        }
        if(songTime >= currentLoopStartTime && songTime <= currentLoopEndTime) {
            insideTheLoop = true;
            // console.log('In the Loop');
        }
        if (songTime >= currentLoopStartTime + currentLoopDuration) {
            console.log('***--- END OF LOOP ---***');
            insideTheLoop = false;
            playhead.style.transform = `translateX(${currentLoopStartTime * pixelsPerSecond}px)`;
            whenPlayerWasStarted = studio.currentTime;
            whenPlayerWasPaused = currentLoopStartTime;
            // return; // ...
        }
    }
    playheadPosition = songTime * pixelsPerSecond;
    playhead.style.transform = `translateX(${playheadPosition}px)`;
    updatePlayheadID = requestAnimationFrame(updatePlayhead);

    // calculate remaining time
    playhead.setAttribute('data-songtime', songTime.toFixed(2));

    const remainingTime = currentAudioFile.duration - songTime;
    remainingTimeDisplay.textContent = remainingTime.toFixed(2);
}

// // --- The Core UI Logic (playPauseBtn event Handler) --- //
// function playOrPause() {
//     // Ensure the context is running with user interaction
//     if (studio.state !== 'running') {
//         studio.resume();
//     }

//     if (!currentAudioFile) {
//         console.log('No audio data loaded.');
//         return;
//     }

//     // --- PAUSE Logic ---
//     if (isPlaying) {
//         console.log('You Pressed PAUSE');
//         console.log('PAUSING at Context Time:', studio.currentTime.toFixed(2));
//         if (loopIsOn) {
//             console.log('You paused the player while loop was active');
//             webAudioPlayer.loop = false;
//             webAudioPlayer.loopStart = 0;
//             webAudioPlayer.loopEnd = 0;
//             webAudioPlayer.stop();
//             isPlaying = false;
//             webAudioPlayer = null;
//             return;

//         }

//         if (webAudioPlayer) {
//             seekingOrPausing = true; // Set flag BEFORE stopping
//             // webAudioPlayer.stop();
//             whenPlayerWasPaused = whenPlayerWasPaused + studio.currentTime - whenPlayerWasStarted; // Formula
//             console.log({ whenPlayerWasPaused });

//             // Calculate and accumulate the elapsed time
//             pausedAt += studio.currentTime - whenPlayerWasStarted;
//             // console.log({ pausedAt }); // ...
//             remainingTime = currentAudioFile.duration - pausedAt;
//             console.log({ remainingTime });
//             webAudioPlayer.stop();
//             isPlaying = false;
//             webAudioPlayer = null;
//             return;

//         }
//         cancelAnimationFrame(updatePlayhead); // ...
//         updatePlayheadID = null;

//     }

//     // --- START/RESUME Logic ---
//     console.log('You Pressed PLAY');
//     messageDisplay.textContent = '';
//     if (loopIsOn) {
//         console.log('Player started while loop was active');
//         console.log('STARTING FROM SONG TIME: ', whenPlayerWasPaused);
//         // console.log('Song Time: ', songTime);
//         whenPlayerWasStarted = studio.currentTime;
//         console.log('Calculated time in song to start: ', whenPlayerWasPaused + studio.currentTime - whenPlayerWasStarted);
//         console.log({ whenPlayerWasStarted });

//         // Create a fresh source node
//         // webAudioPlayer = null;
//         createWebAudioPlayer(currentAudioFile);
//         webAudioPlayer.loop = true;
//         webAudioPlayer.loopStart = currentLoopStartTime;
//         webAudioPlayer.loopEnd = currentLoopEndTime;
//         play(0, whenPlayerWasPaused); // Start the new node with the correct offset
//     } else {
//         console.log('STARTING FROM SONG TIME: ', whenPlayerWasPaused);
//         // console.log('Song Time: ', songTime);
//         whenPlayerWasStarted = studio.currentTime;
//         console.log('Calculated time in song to start: ', whenPlayerWasPaused + studio.currentTime - whenPlayerWasStarted);
//         console.log({ whenPlayerWasStarted });

//         // Create a fresh source node
//         webAudioPlayer = null;
//         createWebAudioPlayer(currentAudioFile);
//         play(0, whenPlayerWasPaused); // Start the new node with the correct offset
//     }

//     console.log('STARTING ON CONTEXT TIME: ', studio.currentTime);
//     isPlaying = true;
//     console.log('Song Time: ', songTime);

//     // Start the rAF loop when starting/resuming
//     if (!updatePlayheadID) {
//         // Use requestAnimationFrame to start the loop
//         updatePlayheadID = requestAnimationFrame(updatePlayhead); // ... turn on again ... //
//     }
//     // UI: Update button icon to 'Pause' here
//     // updatePlayheadID = requestAnimationFrame(updatePlayhead); // ... turn on again ... // ...
// }

// stopBtn event Hanler //

function playOrPause() {
    if (isAudioPlaying) {
        console.log('***--- PAUSE ---***');
        webAudioPlayer.stop();
        webAudioPlayer = null;
        isAudioPlaying = false;
        cancelAnimationFrame(updatePlayheadID);
        updatePlayheadID = null;
        whenPlayerWasPaused = whenPlayerWasPaused + studio.currentTime - whenPlayerWasStarted; // Formula
        return;
    } else { // if is not audio playing
        console.log('***--- PLAY ---***');
        if (loopIsOn) {
            console.log('***--- LOOP ON ---***');
            // songTime = currentLoopStartTime + studio.currentTime - timeLoopWasTriggered; // Cyclical // momentary
            console.log({ songTime });

            if (webAudioPlayer) { // for first time only
                // whenPlayerWasStarted = studio.currentTime;

                currentLoopStartTime = loop.offsetLeft / pixelsPerSecond;
                currentLoopEndTime = currentLoopStartTime + (loop.offsetWidth / pixelsPerSecond);
                currentLoopDuration = currentLoopEndTime - currentLoopStartTime;

                whenPlayerWasPaused = currentLoopStartTime;
                whenPlayerWasStarted = studio.currentTime;

                webAudioPlayer.loop = true;
                webAudioPlayer.loopStart = currentLoopStartTime;
                webAudioPlayer.loopEnd = currentLoopEndTime;

                webAudioPlayer.start(0, whenPlayerWasPaused);
                isAudioPlaying = true;
                updatePlayheadID = requestAnimationFrame(updatePlayhead);
            } else { //for any other time than first
                createWebAudioPlayer();
                // whenPlayerWasStarted = studio.currentTime;

                currentLoopStartTime = loop.offsetLeft / pixelsPerSecond;
                currentLoopEndTime = currentLoopStartTime + (loop.offsetWidth / pixelsPerSecond);
                currentLoopDuration = currentLoopEndTime - currentLoopStartTime;

                whenPlayerWasPaused = currentLoopStartTime;
                whenPlayerWasStarted = studio.currentTime;

                webAudioPlayer.loop = true;
                webAudioPlayer.loopStart = currentLoopStartTime;
                webAudioPlayer.loopEnd = currentLoopEndTime;

                webAudioPlayer.start(0, whenPlayerWasPaused); // ...
                isAudioPlaying = true;
                updatePlayheadID = requestAnimationFrame(updatePlayhead);
            }
        } else { // if loop is Off
            console.log('***--- LOOP OFF ---***');
            if (webAudioPlayer) { // for first time only
                whenPlayerWasStarted = studio.currentTime;
                webAudioPlayer.start(0, whenPlayerWasPaused);
                isAudioPlaying = true;
                updatePlayheadID = requestAnimationFrame(updatePlayhead);
            } else { //for any other time than first
                createWebAudioPlayer();

                // webAudioPlayer.loop = false;
                // webAudioPlayer.loopStart = 0;
                // webAudioPlayer.loopEnd = 0;

                whenPlayerWasStarted = studio.currentTime;
                webAudioPlayer.start(0, whenPlayerWasPaused); // ...
                isAudioPlaying = true;
                updatePlayheadID = requestAnimationFrame(updatePlayhead);
            }
        }
    }
}

function stopAndReturn() {
    if (!isAudioPlaying) { // from paused
        playBtnWasLastClickedOnTime = 0;
        whenPlayerWasStarted = 0;
        pausedAt = 0;
        whenPlayerWasPaused = 0;
        playhead.style.transform = 'translateX(0px)';
        scrollToPlayheadBtn.click(); //
        playhead.setAttribute('data-songtime', whenPlayerWasPaused.toFixed(2));
        remainingTimeDisplay.textContent = currentAudioFile.duration.toFixed(2);
        return;
    } // TODO: update the remaining time //
    webAudioPlayer.stop();
    webAudioPlayer = null;
    seekingOrPausing = true;
    playBtnWasLastClickedOnTime = 0;
    whenPlayerWasStarted = 0;
    pausedAt = 0;
    whenPlayerWasPaused = 0;
    isAudioPlaying = false;
    cancelAnimationFrame(updatePlayheadID);
    playhead.style.transform = 'translateX(0px)';
    // scrollToPlayheadBtn.click(); //
    waveContainer.scrollTo({
        left: 0,
        top: 0
    });
    playhead.setAttribute('data-songtime', whenPlayerWasPaused.toFixed(2));
    // createWebAudioPlayer();
    remainingTimeDisplay.textContent = currentAudioFile.duration.toFixed(2);
}

function play(startTime, offset) {
    webAudioPlayer.start(startTime, offset);
}

function togglePlayback(e) {
    if (e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        playPauseBtn.focus();
        playPauseBtn.click();
    }
}

// ******************** Event Listeners ******************** //

canvas.addEventListener('click', function (e) {
    console.log(`********** ${e.type} event detected on ${e.offsetX}px **********`);
    // TODO: if loopIsOn return //
    if (!currentAudioFile) {
        console.log('No Audio Buffer');
        return;
    }
    if (loopIsOn) {
        console.log('You clicked on the canvas while loop was active'); // ... 
        return;
    }
    const clickX = e.offsetX;
    const seekTime = clickX / pixelsPerSecond;

    if (seekTime >= currentAudioFile.duration) {
        return;
    }
    console.log(`Seeking to: ${seekTime.toFixed(2)}s`);
    playhead.style.transform = `translateX(${clickX}px)`;

    // 3. Stop the current playback if running
    if (isAudioPlaying && webAudioPlayer) {
        // Set the flag *before* stopping so onended doesn't reset pausedAt
        seekingOrPausing = true;
        webAudioPlayer.stop(); // Forcing the user to press play again //
        webAudioPlayer = null;
        // playhead.setAttribute('data-songtime', seekTime);
    }
    // 4. Update our tracking variables to the new seek position
    pausedAt = seekTime;
    whenPlayerWasPaused = seekTime; // Global is Set to ne read on next play //
    isAudioPlaying = false; // Set to false so the next block of code in handleClick runs
    playhead.setAttribute('data-songtime', seekTime);
    cancelAnimationFrame(updatePlayheadID);
    updatePlayheadID = null;
    createWebAudioPlayer();

});

loopOnOffBtn.addEventListener('click', function() {
    if(!loopIsOn) {
        loopIsOn = true;

        loop.classList.add('active');
        this.classList.add('active');

        loopOverlay = document.createElement('div');
        loopOverlay.className = 'loop-overlay';
        loopOverlay.style.left = loop.offsetLeft + 'px';
        loopOverlay.style.width = loop.clientWidth + 'px';
        waveform.appendChild(loopOverlay);

        currentLoopStartTime = loop.offsetLeft / pixelsPerSecond;
        currentLoopEndTime = currentLoopStartTime + (loop.offsetWidth / pixelsPerSecond);
        currentLoopDuration = currentLoopEndTime - currentLoopStartTime;

        if(webAudioPlayer && isAudioPlaying) {
            // new code //
            webAudioPlayer.stop();
            webAudioPlayer = null;
            cancelAnimationFrame(updatePlayheadID);
            createWebAudioPlayer();

            webAudioPlayer.loop = true;
            webAudioPlayer.loopStart = currentLoopStartTime;
            webAudioPlayer.loopEnd = currentLoopEndTime;
            // new code //
            playhead.style.transform = `translateX(${currentLoopStartTime * pixelsPerSecond}px)`;
            playhead.setAttribute('data-songtime', currentLoopStartTime.toFixed(2));
            webAudioPlayer.start(0, currentLoopStartTime);
            console.log({currentLoopStartTime});
            whenPlayerWasPaused = currentLoopStartTime;
            whenPlayerWasStarted = studio.currentTime;
            updatePlayheadID = requestAnimationFrame(updatePlayhead);

        }

    } else { // if loop is off
        loopIsOn = false;

        loop.classList.remove('active');
        this.classList.remove('active');

        loopOverlay.remove();
        loopOverlay = null;

        if(webAudioPlayer) {

            webAudioPlayer.loop = false;
            webAudioPlayer.loopStart = 0;
            webAudioPlayer.loopEnd = 0;
        }
        
    }
});

scrollToPlayheadBtn.addEventListener('click', function () {
    const playheadMatrix = getComputedStyle(playhead).transform;
    // console.log({ playheadMatrix });
    var splitted = playheadMatrix.split('(');
    // console.log(splitted);
    var values = splitted[1];
    // console.log(values);
    var valuesSplitted = values.split(',');
    // console.log(valuesSplitted);
    var playheadPosition = parseFloat(valuesSplitted[4]);
    console.log({ playheadPosition });

    console.log(`You clicked the ${this.id} button`);
    waveContainer.scrollTo({
        left: playheadPosition - 300,
        top: 0
    });
});


//



// ******************** LOOP DOM - ELEMENT DATA (Coordinates, dimensions) ******************** //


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
    if (loopOverlay) {
        loopOverlay.style.left = (e.pageX - initialMousePositionRelToLoopLeft) + 'px';
        loopOverlay.style.width = initialLoopWidth + (initialLoopLeftPosition - (e.pageX)) + initialMousePositionRelToLoopLeft + 'px';
    }
}

leftHandler.addEventListener('pointerup', function (e) {
    e.stopPropagation();
    leftHandler.removeEventListener('pointermove', setLoopStart);
    // currentLoopStartTime = loop.offsetLeft / pixelsPerSecond; // ... //
    //if(loopOverlay) {} //
    currentLoopStartTime = loop.offsetLeft / pixelsPerSecond; // ...
    if(webAudioPlayer && webAudioPlayer.loop) {
        webAudioPlayer.loopStart = currentLoopStartTime;
    }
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
    if(loopOverlay) {
        loopOverlay.style.width = (e.pageX - initialLoopLeftPosition - initialMousePositionRelToLoopRight) + 'px';
    }
}

rightHandler.addEventListener('pointerup', function (e) {
    e.stopPropagation();
    rightHandler.removeEventListener('pointermove', setLoopEnd);
    currentLoopEndTime = (loop.offsetLeft + loop.offsetWidth) / pixelsPerSecond; // ...
    console.log(currentLoopEndTime);
    if(webAudioPlayer && webAudioPlayer.loop) {
        webAudioPlayer.loopEnd = currentLoopEndTime;
    }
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
    if(loopOverlay) {
        loopOverlay.style.left = ((e.pageX)/** + timeline.scrollLeft */ - initialMousePositionRelToLoopLeft) + 'px'; // √
    }
}

middleHandler.addEventListener('pointerup', function (e) {
    e.stopPropagation();
    middleHandler.removeEventListener('pointermove', moveLoop);
    currentLoopStartTime = loop.offsetLeft / pixelsPerSecond; // ...
    currentLoopEndTime = (loop.offsetLeft + loop.offsetWidth) / pixelsPerSecond;
    if(webAudioPlayer && webAudioPlayer.loop) {
        webAudioPlayer.loopStart = currentLoopStartTime;
        webAudioPlayer.loopEnd = currentLoopEndTime;
    }
});

audio.addEventListener('dblclick', function (e) {
    loop.style.left = e.pageX - audioPosition + timeline.scrollLeft - (loop.getBoundingClientRect().width / 2) + 'px';
    if(loopOverlay) {
        loopOverlay.style.left = e.pageX - audioPosition + timeline.scrollLeft - (loop.getBoundingClientRect().width / 2) + 'px';
    }
    currentLoopStartTime = loop.offsetLeft / pixelsPerSecond; // ...
    currentLoopEndTime = (loop.offsetLeft + loop.offsetWidth) / pixelsPerSecond;
    if(webAudioPlayer && webAudioPlayer.loop) {
        webAudioPlayer.loopStart = currentLoopStartTime;
        webAudioPlayer.loopEnd = currentLoopEndTime;
    }
});

//

[leftHandler, rightHandler, middleHandler].forEach(function (handler) {
    handler.addEventListener('click', function (e) {
        e.stopPropagation();
    });
});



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
    // console.log('SCROLLING');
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
