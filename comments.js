// // // // // //  // Canvas Code //
// // // // // //     // const duration = audioPlayer.duration;
// // // // // //     // const currentTime = audioPlayer.currentTime;
// // // // // //     // const playRatio = (duration && duration > 0) ? (currentTime / duration) : 0;

// // // // // //     // Redraw the entire waveform AND the playhead at the new position
// // // // // //     // drawWaveform(
// // // // // //     //     drawParams.ctx, 
// // // // // //     //     channelData, // Make sure you store this data globally after decoding
// // // // // //     //     drawParams.intendedWidth, 
// // // // // //     //     drawParams.intendedHeight,
// // // // // //     //     playRatio // Pass the ratio to the draw function
// // // // // //     // );

// // // // // //     // Custom Random Amplitude Bars //
// // // // // //     // const randomHeight = Math.round((Math.random() * 100)) + 'px';
// // // // // //     // const bar = document.createElement('div');
// // // // // //     // bar.className = 'bar';
// // // // // //     // bar.style.position = 'absolute';
// // // // // //     // bar.style.top = `calc(50% - (${randomHeight} / 2))`;
// // // // // //     // bar.style.left = (newPosition) + 'px';
// // // // // //     // bar.style.width = (pixelsPerSecond / zoomFactor) + 'px';
// // // // // //     // bar.style.height = randomHeight;
// // // // // //     // bar.style.backgroundColor = 'fuchsia';
// // // // // //     // waveform.appendChild(bar);

// // // // // //     // if(waveform.children[progressCounter].className === 'bar') {
// // // // // //     //     waveform.children[progressCounter].style.backgroundColor = '#75dae1';
// // // // // //     // }


// // // // // //     // --- Draw the Playhead ---
// // // // // //     // if (currentTimeRatio > 0) {
// // // // // //     //     const playheadX = width * currentTimeRatio;
// // // // // //     //     ctx.strokeStyle = '#ff0000'; // Red color for the playhead
// // // // // //     //     ctx.lineWidth = 2; // Thicker line

// // // // // //     //     ctx.beginPath();
// // // // // //     //     ctx.moveTo(playheadX, 0);
// // // // // //     //     ctx.lineTo(playheadX, height);
// // // // // //     //     ctx.stroke();
// // // // // //     // }


// // // // // //     // MANUS AI CODE //


// // // // // // // loop.addEventListener('dblclick', function (e) {
// // // // // // //     e.stopPropagation();
// // // // // // //     this.classList.toggle('active');

// // // // // // //     if (audioCtx.state === 'suspended') {
// // // // // // //         audioCtx.resume();
// // // // // // //     }

// // // // // // //     if (this.classList.contains('active')) {
// // // // // // //         // --- INTENT: TURN LOOP ON ---
// // // // // // //         // This part of the logic is mostly correct.
// // // // // // //         // It stops whatever is playing and starts a new, looping source.

// // // // // // //         // =================================================================
// // // // // // //         // THE FIX FOR DISTORTED AUDIO IS HERE:
// // // // // // //         // Aggressively stop and disconnect any player that might exist,
// // // // // // //         // no matter its state. This prevents overlapping audio.
// // // // // // //         if (webAudioPlayer) {
// // // // // // //             try {
// // // // // // //                 webAudioPlayer.stop(0);
// // // // // // //                 webAudioPlayer.disconnect();
// // // // // // //             } catch (e) {
// // // // // // //                 // It's okay if this fails (e.g., if the node was already stopped).
// // // // // // //                 // The important part is that we are about to replace it.
// // // // // // //                 console.warn("Error stopping previous player, but continuing anyway:", e.message);
// // // // // // //             }
// // // // // // //         }

// // // // // // //         if (webAudioPlayer && isLooping) {
// // // // // // //             webAudioPlayer.stop(0);
// // // // // // //             webAudioPlayer.disconnect();
// // // // // // //         }

// // // // // // //         console.log('LOOP IS ACTIVE');
// // // // // // //         const loopStartTime = this.offsetLeft / pixelsPerSecond;
// // // // // // //         const loopEndTime = (this.offsetLeft + this.clientWidth) / pixelsPerSecond;
// // // // // // //         loopOverlay = document.createElement('div');
// // // // // // //         loopOverlay.className = 'loop-overlay';
// // // // // // //         loopOverlay.style.left = this.offsetLeft + 'px';
// // // // // // //         loopOverlay.style.width = this.clientWidth + 'px';
// // // // // // //         waveform.appendChild(loopOverlay);

// // // // // // //         if (!audioBuffer) return;

// // // // // // //         audioBuffer.then(function (resolvedAudioBuffer) {
// // // // // // //             webAudioPlayer = audioCtx.createBufferSource();
// // // // // // //             webAudioPlayer.buffer = resolvedAudioBuffer;
// // // // // // //             webAudioPlayer.connect(audioCtx.destination);

// // // // // // //             webAudioPlayer.loop = true;
// // // // // // //             webAudioPlayer.loopStart = loopStartTime;
// // // // // // //             webAudioPlayer.loopEnd = loopEndTime;

// // // // // // //             // When starting a loop, we always begin from the loop's start time.
// // // // // // //             startOffset = loopStartTime;
// // // // // // //             playbackStartTime = audioCtx.currentTime - startOffset;

// // // // // // //             webAudioPlayer.start(audioCtx.currentTime, startOffset);

// // // // // // //             // Update state and start animation if needed.
// // // // // // //             isLooping = true;
// // // // // // //             if (!isPlaying) {
// // // // // // //                 isPlaying = true;
// // // // // // //                 requestAnimationFrame(updatePlayhead);
// // // // // // //             }
// // // // // // //         });

// // // // // // //     } else {
// // // // // // //         // --- INTENT: TURN LOOP OFF (AND CONTINUE PLAYING SEAMLESSLY) ---
// // // // // // //         console.log('LOOP IS INACTIVE');
// // // // // // //         loopOverlay.remove();
// // // // // // //         loopOverlay = null;
// // // // // // //         console.log(loopOverlay);

// // // // // // //         if (!webAudioPlayer || !isPlaying) {
// // // // // // //             isLooping = false;
// // // // // // //             return;
// // // // // // //         }

// // // // // // //         // 1. Calculate the current playback position
// // // // // // //         const loopStart = webAudioPlayer.loopStart;
// // // // // // //         const loopDuration = webAudioPlayer.loopEnd - loopStart;
// // // // // // //         const elapsedTime = audioCtx.currentTime - playbackStartTime;
// // // // // // //         const timeWithinLoop = elapsedTime % loopDuration;
// // // // // // //         const currentPlaybackTime = loopStart + timeWithinLoop;

// // // // // // //         // 2. Stop the current (looping) source
// // // // // // //         webAudioPlayer.stop(0);
// // // // // // //         webAudioPlayer.disconnect();

// // // // // // //         audioBuffer.then(function (resolvedAudioBuffer) {
// // // // // // //             webAudioPlayer = audioCtx.createBufferSource();
// // // // // // //             webAudioPlayer.buffer = resolvedAudioBuffer;
// // // // // // //             webAudioPlayer.connect(audioCtx.destination);

// // // // // // //             // 4. Start the new source from the calculated position
// // // // // // //             startOffset = currentPlaybackTime;
// // // // // // //             playbackStartTime = audioCtx.currentTime - startOffset;
// // // // // // //             webAudioPlayer.start(audioCtx.currentTime, startOffset);

// // // // // // //             // =================================================================
// // // // // // //             // THE FIX IS HERE:
// // // // // // //             // We have a new player instance, so we MUST restart the animation loop.
// // // // // // //             requestAnimationFrame(updatePlayhead);
// // // // // // //             // =================================================================

// // // // // // //             // Update the state flag.
// // // // // // //             isLooping = false;
// // // // // // //         });

// // // // // // //     }
// // // // // // // });


// // // // // // // function drawWaveform(channelData, params, currentTimeRatio = 0) {
// // // // // // //     console.trace('Draw Waveform Running...');
// // // // // // //     const canvasCtx = canvas.getContext('2d');
// // // // // // //     const samples = channelData;
// // // // // // //     console.log({samples});
// // // // // // //     const sampleCount = samples.length;

// // // // // // //     canvasCtx.clearRect(0, 0, params.intendedWidth, params.intendedHeight);
// // // // // // //     canvasCtx.fillStyle = '#007bff';

// // // // // // //     const centerY = params.intendedHeight / 2;
// // // // // // //     const samplesPerPixel = sampleCount / params.width;
// // // // // // //     const verticalScaleFactor = 0.5; // Adjust this factor to zoom

// // // // // // //     canvasCtx.beginPath();
// // // // // // //     canvasCtx.moveTo(0, centerY);

// // // // // // //     for (let x = 0; x < params.intendedWidth; x++) {
// // // // // // //         let min = 1.0;
// // // // // // //         let max = -1.0;

// // // // // // //         const startSample = Math.floor(x * samplesPerPixel);
// // // // // // //         const endSample = Math.min(startSample + samplesPerPixel, sampleCount);

// // // // // // //         for (let i = startSample; i < endSample; i++) {
// // // // // // //             const sample = samples[i];
// // // // // // //             if (sample < min) { min = sample; }
// // // // // // //             if (sample > max) { max = sample; }
// // // // // // //         }

// // // // // // //         const yMax = centerY - (max * centerY * verticalScaleFactor);
// // // // // // //         const yMin = centerY - (min * centerY * verticalScaleFactor);

// // // // // // //         canvasCtx.lineTo(x, yMax);
// // // // // // //         canvasCtx.lineTo(x, yMin);
// // // // // // //     }

// // // // // // //     canvasCtx.lineTo(params.intendedWidth, centerY);
// // // // // // //     canvasCtx.closePath();
// // // // // // //     canvasCtx.fill();


// // // // // // // }



// // // // // // // function setupAndDrawWaveform(audioBuffer) {
// // // // // // //     console.log("Setting up canvas and data for waveform drawing...");

// // // // // // //     // const canvas = document.getElementById('waveform-canvas');
// // // // // // //     if (!canvas) {
// // // // // // //         console.error("FATAL: Canvas element with ID 'waveform-canvas' not found.");
// // // // // // //         return;
// // // // // // //     }

// // // // // // //     const ctx = canvas.getContext('2d');
// // // // // // //     if (!ctx) {
// // // // // // //         console.error("FATAL: Could not get 2D context from canvas.");
// // // // // // //         return;
// // // // // // //     }

// // // // // // //     // =================================================================
// // // // // // //     // THE FINAL, CORRECT FIX
// // // // // // //     // =================================================================

// // // // // // //     // 1. Get the container that DEFINES the width.
// // // // // // //     // const waveform = document.getElementById('waveform-container');
// // // // // // //     if (!waveform) {
// // // // // // //         console.error("FATAL: The 'waveform-container' element was not found.");
// // // // // // //         return;
// // // // // // //     }

// // // // // // //     // 2. Get the final, computed width from the container.
// // // // // // //     const finalWidth = waveform.clientWidth;
// // // // // // //     const finalHeight = waveform.clientHeight; // Or a fixed height like 150

// // // // // // //     // 3. CRITICAL STEP: Explicitly set the canvas's drawing surface size.
// // // // // // //     // This is not the same as CSS width/height. This sets the actual number of pixels
// // // // // // //     // the drawing context has to work with.
// // // // // // //     canvas.width = finalWidth;
// // // // // // //     canvas.height = finalHeight;

// // // // // // //     // 4. Get the audio data.
// // // // // // //     const channelData = audioBuffer.getChannelData(0);

// // // // // // //     // 5. Call your drawing function, passing in the GUARANTEED, CORRECT dimensions.
// // // // // // //     // We are no longer guessing or reading a potentially incorrect clientWidth from the canvas itself.
// // // // // // //     drawWaveform(ctx, channelData, finalWidth, finalHeight);
// // // // // // // }


// // // // // // // function setupEventListeners() {
// // // // // // //     playPauseBtn.addEventListener('click', function () {
// // // // // // //         console.log('--- Play/Pause Button Clicked ---');
// // // // // // //         if (isPlaying) {
// // // // // // //             pauseAudio();
// // // // // // //         } else {
// // // // // // //             playAudio(startOffset);
// // // // // // //         }
// // // // // // //     });

// // // // // // //     stopBtn.addEventListener('click', function () {
// // // // // // //         // if (isPlaying) {
// // // // // // //         //     audioPlayer.pause();
// // // // // // //         //     // audioPlayer.currentTime = 0;
// // // // // // //         //     cancelAnimationFrame(progressIntervalID);
// // // // // // //         //     progressIntervalID = null;
// // // // // // //         //     isPlaying = false;
// // // // // // //         // }
// // // // // // //         // audioPlayer.currentTime = 0;
// // // // // // //     });

// // // // // // //     scrollToPlayheadBtn.addEventListener('click', function () {
// // // // // // //         waveContainer.scrollTo({
// // // // // // //             left: playhead.offsetLeft - 100,
// // // // // // //             top: 0,
// // // // // // //         });
// // // // // // //     });
// // // // // // //     loop.addEventListener('dblclick', function (e) {
// // // // // // //         console.log('--- Loop Element Double-Clicked ---');
// // // // // // //         e.stopPropagation();
// // // // // // //         this.classList.toggle('active');

// // // // // // //         if (this.classList.contains('active')) {
// // // // // // //             const loopConf = {
// // // // // // //                 start: this.offsetLeft / pixelsPerSecond,
// // // // // // //                 end: (this.offsetLeft + this.clientWidth) / pixelsPerSecond
// // // // // // //             };
// // // // // // //             playAudio(loopConf.start, loopConf);
// // // // // // //         } else {
// // // // // // //             if (!webAudioPlayer) return;

// // // // // // //             const loopStart = webAudioPlayer.loopStart;
// // // // // // //             const loopDuration = webAudioPlayer.loopEnd - loopStart;
// // // // // // //             const timeWithinLoop = (audioCtx.currentTime - playbackStartTime) % loopDuration;
// // // // // // //             const exitTime = loopStart + timeWithinLoop;

// // // // // // //             playAudio(exitTime);
// // // // // // //         }
// // // // // // //     });

// // // // // // // }

// // // // // // // Unused code ... //
// // // // // // // function pauseAudio() {
// // // // // // //     if (!isPlaying) {
// // // // // // //         return; // Do nothing if we're already paused.
// // // // // // //     }

// // // // // // //     console.log("Pausing playback...");

// // // // // // //     let absoluteTime;
// // // // // // //     if (isLooping) {
// // // // // // //         // If we are in a loop, calculate the position within the loop.
// // // // // // //         const loopStart = webAudioPlayer.loopStart;
// // // // // // //         const loopDuration = webAudioPlayer.loopEnd - loopStart;
// // // // // // //         const elapsedTime = audioCtx.currentTime - playbackStartTime;
// // // // // // //         absoluteTime = loopStart + (elapsedTime % loopDuration);
// // // // // // //     } else {
// // // // // // //         // If not in a loop, the calculation is simple.
// // // // // // //         absoluteTime = audioCtx.currentTime - playbackStartTime;
// // // // // // //     }

// // // // // // //     // Store this correctly calculated time as our resume offset.
// // // // // // //     startOffset = absoluteTime;
// // // // // // //     console.log(`Storing offset: ${startOffset.toFixed(2)}s`);

// // // // // // //     // Stop the audio player.
// // // // // // //     if (webAudioPlayer) {
// // // // // // //         try {
// // // // // // //             webAudioPlayer.stop(0);
// // // // // // //             webAudioPlayer.disconnect();
// // // // // // //         } catch (e) {
// // // // // // //             // It's safe to ignore errors here.
// // // // // // //         }
// // // // // // //     }

// // // // // // //     // =================================================================
// // // // // // //     // THE FINAL FIX IS HERE:
// // // // // // //     // When we pause, we must exit ALL playback states, including looping.
// // // // // // //     // This ensures the UI and the audio engine state are always in sync.
// // // // // // //     // =================================================================
// // // // // // //     isPlaying = false; // Stop the animation loop.
// // // // // // //     isLooping = false; // We are no longer in a loop.

// // // // // // //     // Also, update the UI to reflect this change!
// // // // // // //     // Find the loop element (assuming it has an id 'loop' or a class).
// // // // // // //     const loopElement = document.getElementById('loop'); // Or use your variable for it
// // // // // // //     if (loopElement) {
// // // // // // //         loopElement.classList.remove('active');
// // // // // // //     }
// // // // // // // }


// // // // // // // function playAudio(fromOffset, isLoopingConfig = null) {
// // // // // // //     console.log(`%cPLAY AUDIO CALLED. fromOffset: ${fromOffset.toFixed(4)}s. isLooping: ${!!isLoopingConfig}`, 'color: green; font-weight: bold;');

// // // // // // //     // Stop any previously playing audio to prevent overlaps.
// // // // // // //     if (isPlaying) {
// // // // // // //         console.log('%c  > Another track is playing. Calling pauseAudio() first.', 'color: green;');
// // // // // // //         pauseAudio();
// // // // // // //     }

// // // // // // //     if (!audioBuffer) {
// // // // // // //         console.error('FATAL: audioBuffer is not loaded. Cannot play.');
// // // // // // //         return;
// // // // // // //     }

// // // // // // //     audioBuffer.then(function (resolvedAudioBuffer) {
// // // // // // //         console.log('%c  > audioBuffer promise resolved.', 'color: green;');
// // // // // // //         webAudioPlayer = audioCtx.createBufferSource();
// // // // // // //         webAudioPlayer.buffer = resolvedAudioBuffer;
// // // // // // //         webAudioPlayer.connect(audioCtx.destination);

// // // // // // //         if (isLoopingConfig) {
// // // // // // //             console.log(`%c  > LOOP ENABLED. Start: ${isLoopingConfig.start.toFixed(4)}, End: ${isLoopingConfig.end.toFixed(4)}`, 'color: green;');
// // // // // // //             webAudioPlayer.loop = true;
// // // // // // //             webAudioPlayer.loopStart = isLoopingConfig.start;
// // // // // // //             webAudioPlayer.loopEnd = isLoopingConfig.end;
// // // // // // //         } else {
// // // // // // //             console.log('%c  > Loop disabled for this playback.', 'color: green;');
// // // // // // //         }

// // // // // // //         // The crucial clock anchor calculation
// // // // // // //         playbackStartTime = audioCtx.currentTime - fromOffset;
// // // // // // //         console.log(`%c  > New playbackStartTime: ${playbackStartTime.toFixed(4)}`, 'color: green;');

// // // // // // //         console.log(`%c  > Calling .start(0, ${fromOffset.toFixed(4)})`, 'color: green;');
// // // // // // //         webAudioPlayer.start(0, fromOffset); // Using 0 for 'when' is equivalent to currentTime

// // // // // // //         // Update global state
// // // // // // //         isPlaying = true;
// // // // // // //         isLooping = !!isLoopingConfig;
// // // // // // //         console.log(`%c  > Set isPlaying=${isPlaying}, isLooping=${isLooping}. Starting animation.`, 'color: green;');
// // // // // // //         requestAnimationFrame(updatePlayhead);
// // // // // // //     });
// // // // // // // }



// // // // // // // function updatePlayhead() {
// // // // // // //     if (!isPlaying) {
// // // // // // //         return;
// // // // // // //     }

// // // // // // //     let calculatedTime;
// // // // // // //     if (isLooping) {
// // // // // // //         const loopStart = webAudioPlayer.loopStart;
// // // // // // //         const loopEnd = webAudioPlayer.loopEnd;
// // // // // // //         const loopDuration = loopEnd - loopStart;
// // // // // // //         const elapsedTime = audioCtx.currentTime - playbackStartTime;
// // // // // // //         calculatedTime = loopStart + (elapsedTime % loopDuration);
// // // // // // //     } else {
// // // // // // //         calculatedTime = audioCtx.currentTime - playbackStartTime;
// // // // // // //     }

// // // // // // //     // Boundary check
// // // // // // //     if (webAudioPlayer.buffer && calculatedTime >= webAudioPlayer.buffer.duration) {
// // // // // // //         // ... (logic for ending track)
// // // // // // //         isPlaying = false;
// // // // // // //     }

// // // // // // //     // =================================================================
// // // // // // //     // THE FIX: Continuously update our global, absolute time variable.
// // // // // // //     currentAbsoluteTime = calculatedTime;
// // // // // // //     // =================================================================

// // // // // // //     const playheadPosition = currentAbsoluteTime * pixelsPerSecond;
// // // // // // //     playhead.style.left = `${playheadPosition}px`;

// // // // // // //     requestAnimationFrame(updatePlayhead);
// // // // // // // }
// // // // // // // ...Unused code //
// // // // // // // let zoomFactor = 32; // Not used ... //
// // // // // // // let drawParams; // Not used ... //
// // // // // // // let channelData; // Not used ... //
// // // // // // // let playbackStartTime = 0; // Not used ... //
// // // // // // // let startOffset = 0; // Not used ... //
// // // // // // // let currentAbsoluteTime = 0; // Not used ... //

// // // // // // // function updateRemainingTimeDisplay() {
// // // // // // //     const duration = currentAudioBuffer.duration;
// // // // // // //     // Calculate the current elapsed time using the reliable tracking variables
// // // // // // //     let currentTimeInSeconds = pausedAt + (audioCtx.currentTime - startTime);
// // // // // // //     let remainingTime = duration - currentTimeInSeconds;

// // // // // // //     // *** FIX 1: Cap the displayed time at 0 ***
// // // // // // //     if (remainingTime <= 0) {
// // // // // // //         remainingTime = 0;
// // // // // // //         // Also clear the interval immediately here if we reach 0 this way
// // // // // // //         if (updateDisplayInterval) {
// // // // // // //             clearInterval(updateDisplayInterval);
// // // // // // //             updateDisplayInterval = null;
// // // // // // //         }
// // // // // // //     }

// // // // // // //     // Format and update your UI element
// // // // // // //     // const formattedRemaining = formatTime(remainingTime);
// // // // // // //     remainingTimeDisplay.textContent = remainingTime.toFixed(2);
// // // // // // //     updatePlayhead(); // ??? ... //

// // // // // // //     // Stop the interval if the audio has finished playing (redundant with the cap above, but safe)
// // // // // // //     if (currentTimeInSeconds >= duration) {
// // // // // // //         // The onended handler will eventually handle final UI cleanup
// // // // // // //         // The interval will be stopped by the cap above
// // // // // // //         return;
// // // // // // //     }
// // // // // // // }

// // // // // // // You Pressed PAUSE
// // // // // // // app.js:501 PAUSING at Context Time: 27.64
// // // // // // // app.js:507 {whenPlayerWasPaused: 33.489206349206356}
// // // // // // // app.js:511 {pausedAt: 9.54920634920635}
// // // // // // // app.js:513 {remainingTime: 49.49077097505669}
// // // // // // // app.js:516 Calculated pausedAt time: 9.55
// // // // // // // audioCtx.currentTime
// // // // // // // 236.5010430839002
// // // // // // // app.js:541 You Pressed PLAY
// // // // // // // app.js:542 STARTING/RESUMING from offset: 9.55
// // // // // // // app.js:545 {whenPlayerWasStarted: 239.93179138321995}
// // // // // // // app.js:560 LOG: New segment start reference time (context.currentTime): 239.93
// // // // // // // app.js:561 LOG: Starting with offset: 33.49
// // // // // // // app.js:563 Song Time:  33.477596371882086

// // // // // // function createTimeMarkers(audioDuration) { // in seconds //
// // // // // //     if (previous) {
// // // // // //         time.innerHTML = '';
// // // // // //     }
// // // // // //     console.trace('createTimeMarkers function Running');
// // // // // //     let i;
// // // // // //     for (i = 0; i < audioDuration; i++) {
// // // // // //         const second = document.createElement('span');
// // // // // //         second.textContent = i;
// // // // // //         second.style.display = 'inline-block';
// // // // // //         second.style.width = pixelsPerSecond + 'px'; //
// // // // // //         second.style.fontSize = '10px';
// // // // // //         // second.style.border = '1px solid';
// // // // // //         second.style.backgroundColor = 'black';
// // // // // //         second.style.color = 'white';
// // // // // //         second.style.textAlign = 'center';
// // // // // //         second.style.borderLeft = '1px solid red';
// // // // // //         time.appendChild(second);
// // // // // //     }

// // // // // //     // Dimensions of elements based on audio duration and max Values for Sliders //
// // // // // //     // These are all Globals //
// // // // // //     audio.style.width = (i * pixelsPerSecond) + 'px';
// // // // // //     time.style.width = audio.getBoundingClientRect().width + 'px';
// // // // // //     waveform.style.width = time.getBoundingClientRect().width + 'px';
// // // // // //     canvas.style.width = waveform.getBoundingClientRect().width + 'px';
// // // // // //     // totalWaveformTrackWidth = parseInt(getComputedStyle(waveform).width);

// // // // // //     timelineHandler.max = audio.getBoundingClientRect().width;
// // // // // //     timelineHandler.style.width = timeline.getBoundingClientRect().width + 'px'; //
// // // // // //     moveLoopHandler.max = audio.getBoundingClientRect().width;
// // // // // //     moveLoopHandler.style.width = timeline.getBoundingClientRect().width + 'px'; //
// // // // // //     // drawParams = setupHighDPICanvas(canvas.getBoundingClientRect().width, canvas.getBoundingClientRect().height);
// // // // // //     // console.trace({ drawParams });
// // // // // //     // drawWaveform()
// // // // // //     // return drawParams;
// // // // // // }

// // // // // // function createWebAudioPlayer(audioBuffer) {
// // // // // //     if(webAudioPlayer) {
// // // // // //         webAudioPlayer.disconnect();
// // // // // //         webAudioPlayer = null;
// // // // // //     }
// // // // // //     webAudioPlayer = audioCtx.createBufferSource();
// // // // // //     webAudioPlayer.buffer = audioBuffer;
// // // // // //     // console.trace('Buffer: ', webAudioPlayer.buffer);
// // // // // //     webAudioPlayer.connect(audioCtx.destination);

// // // // // //     webAudioPlayer.onended = function (e) {
// // // // // //         console.log('Event of type ', e.type.toUpperCase(), ' was triggered');
// // // // // //         this.disconnect();

// // // // // //         // ⚠️ We MUST stop the interval here if the audio finished naturally ⚠️
// // // // // //         if (updatePlayheadID) {
// // // // // //             cancelAnimationFrame(updatePlayheadID);
// // // // // //             updatePlayheadID = null;
// // // // // //             console.log('--- INTERVAL STOPPED (ONENDED) ---');
// // // // // //         }

// // // // // //         if (!seekingOrPausing) {
// // // // // //             // This happens only if the audio played to the very end naturally
// // // // // //             console.log('Audio finished naturally.');
// // // // // //             pausedAt = 0;
// // // // // //             // playBtnWasLastClickedOnTime = 0;
// // // // // //             whenPlayerWasPaused = 0;
// // // // // //             whenPlayerWasStarted = 0; // ... //
// // // // // //             // *** FIX 2: Manually set the display to 0:00 immediately ***
// // // // // //             remainingTimeDisplay.textContent = 0;
// // // // // //             cancelAnimationFrame(updatePlayheadID); // ...12: 17
// // // // // //         } else {
// // // // // //             // This happens if handleClick() called .stop()
// // // // // //             console.log('Audio stopped manually.');
// // // // // //             seekingOrPausing = false; // Reset the flag
// // // // // //             // cancelAnimationFrame(updatePlayheadID);
// // // // // //             // updatePlayheadID = null;
// // // // // //             if (loopIsOn) {
// // // // // //                 console.log('Loop Is ON');
// // // // // //                 console.log({ seekingOrPausing });

// // // // // //                 webAudioPlayer = null;
// // // // // //                 webAudioPlayer = audioCtx.createBufferSource();
// // // // // //                 webAudioPlayer.buffer = audioBuffer;
// // // // // //                 webAudioPlayer.connect(audioCtx.destination);
// // // // // //                 console.trace({webAudioPlayer});

// // // // // //                 webAudioPlayer.loop = true;
// // // // // //                 webAudioPlayer.loopStart = currentLoopStartTime;
// // // // // //                 webAudioPlayer.loopEnd = currentLoopEndTime;

// // // // // //                 play(0, currentLoopStartTime);
// // // // // //                 // whenPlayerWasStarted = audioCtx.currentTime; // ... //
// // // // // //                 // whenPlayerWasStarted = currentLoopStartTime; // ... //
// // // // // //                 // whenPlayerWasPaused = currentLoopEndTime; // ... //
// // // // // //                 isPlaying = true;
// // // // // //                 console.log({ songTime });
// // // // // //                 playhead.style.transform = `translateX(${currentLoopStartTime * pixelsPerSecond}px)`; // ... //
// // // // // //                 // if (!updatePlayheadID) {
// // // // // //                 //     // Use requestAnimationFrame to start the loop
// // // // // //                 //     updatePlayheadID = requestAnimationFrame(updatePlayhead); // ... turn on again ... //
// // // // // //                 // }
// // // // // //                 updatePlayheadID = requestAnimationFrame(updatePlayhead);
// // // // // //             }
// // // // // //         }

// // // // // //         // isPlaying = false;
// // // // // //         // webAudioPlayer = null;

// // // // // //         // UI: Update button icon to 'Play' here
// // // // // //         // updateDisplayInterval = requestAnimationFrame(updatePlaybackDisplay); // ??? ... //
// // // // // //         // cancelAnimationFrame(updatePlaybackDisplay);
// // // // // //         // updateDisplayInterval = null;

// // // // // //         // ❌ REMOVED THE PROBLEM CODE HERE ❌
// // // // // //     }
// // // // // // }

// // // // // function updatePlayhead() {
// // // // //     if (!isPlaying || !currentAudioFile) return;

// // // // //     if (loopIsOn) {

// // // // //         songTime = currentLoopStartTime + audioCtx.currentTime - timeLoopWasTriggered;
// // // // //     }
// // // // //     else {
// // // // //         songTime = whenPlayerWasPaused + audioCtx.currentTime - whenPlayerWasStarted;
// // // // //     }

// // // // //     const songDuration = currentAudioFile.duration;
// // // // //     // songTime = pausedAt + (audioCtx.currentTime - whenPlayWasClicked);
// // // // //     // songTime = whenPlayerWasPaused + (audioCtx.currentTime - whenPlayerWasStarted); // ... //
// // // // //     // console.log({ songTime }); // ...
// // // // //     playhead.setAttribute('data-songtime', songTime.toFixed(2));

// // // // //     //


// // // // //     // console.log({ songTime });

// // // // //     // Calculate the percentage
// // // // //     // const progressPercentage = (songTime / songDuration);

// // // // //     // New Code //
// // // // //     // const canvasWidth = canvas.offsetWidth;
// // // // //     // const FPS = 60;
// // // // //     // playheadOffset = canvas.offsetWidth / (FPS * currentAudioFile.duration);
// // // // //     // console.log({ playheadOffset });
// // // // //     // playheadPosition += playheadOffset;
// // // // //     playheadPosition = songTime * pixelsPerSecond;
// // // // //     // console.log({ playheadPosition });

// // // // //     // *** Position the playhead based on percentage of canvas width ***
// // // // //     // const canvasWidth = canvas.offsetWidth; // Get the actual rendered width of the canvas
// // // // //     // const playheadPositionInSong = canvasWidth * progressPercentage; // AI Code //
// // // // //     // const playheadPositionInLoop = songTime * pixelsPerSecond;
// // // // //     // console.log('songTime: ', songTime);
// // // // //     // console.log('playheadPositionInLoop: ', playheadPositionInLoop);
// // // // //     // console.log('playheadPositionInSong: ', playheadPositionInSong);
// // // // //     if (songTime >= currentAudioFile.duration) { // Force the playhead to move to the end //
// // // // //         // Use the globally stored variable that matches canvas.width
// // // // //         playhead.style.transform = `translateX(${totalCanvasWidth}px)`;
// // // // //         // console.log(getComputedStyle(playhead).transform);
// // // // //         // Stop your 60fps loop
// // // // //         updatePlayheadID = cancelAnimationFrame(updatePlayhead);
// // // // //         return;
// // // // //     }
// // // // //     playhead.style.transform = `translateX(${playheadPosition}px)`;



// // // // //     // Also update your time display here (using the logic from before)
// // // // //     const remainingTime = songDuration - songTime;
// // // // //     // Cap remaining time at 0 visually to avoid offsets
// // // // //     remainingTimeDisplay.textContent = remainingTime.toFixed(2);

// // // // //     if (loopIsOn && (songTime >= Number((currentLoopStartTime + currentLoopDuration).toFixed(6)))) { // Greater  than loop Duration //
// // // // //         console.log('TIME TO LOOP ... GO BACK!!!');
// // // // //         playhead.style.transform = `translateX(${currentLoopStartTime * pixelsPerSecond}px)`;
// // // // //         timeLoopWasTriggered = audioCtx.currentTime;
// // // // //         // songTime = currentLoopStartTime;
// // // // //         // whenPlayerWasPaused = whenPlayerWasPaused + audioCtx.currentTime - whenPlayerWasStarted; // Formula
// // // // //         // whenPlayerWasPaused = currentLoopEndTime;
// // // // //         // whenPlayerWasStarted = currentLoopStartTime;
// // // // //         // return;
// // // // //     }
// // // // //     // songTime = whenPlayerWasPaused + audioCtx.currentTime - whenPlayWasClicked; // ... //
// // // // //     // console.log({ songTime });
// // // // //     // console.log({ currentLoopEndTime });
// // // // //     // return songTime;

// // // // //     // Request the next animation frame
// // // // //     updatePlayheadID = requestAnimationFrame(updatePlayhead);

// // // // // }

// // // // function countSongTime() {
// // // //     if (loopIsOn && (songTime == currentLoopEndTime || songTime > currentLoopEndTime - 1)) {
// // // //         console.log('TIME TO LOOP ... GO BACK!!!');
// // // //         // doTheLoop(currentLoopStartTime);
// // // //         return;
// // // //     }
// // // //     songTime = whenPlayerWasPaused + audioCtx.currentTime - whenPlayerWasStarted;
// // // //     console.log({ songTime });
// // // //     // console.log({ currentLoopEndTime });
// // // //     return songTime;
// // // // }

// // // function playOrPause() {
// // //     // Ensure the context is running with user interaction
// // //     if (audioCtx.state !== 'running') {
// // //         audioCtx.resume();
// // //     }

// // //     if (!currentAudioFile) {
// // //         console.log('No audio data loaded.');
// // //         return;
// // //     }

// // //     // --- PAUSE Logic ---
// // //     if (isPlaying) {
// // //         console.log('You Pressed PAUSE');
// // //         console.log('PAUSING at Context Time:', audioCtx.currentTime.toFixed(2));
// // //         if (loopIsOn) {
// // //             console.log('You paused the player while loop was active');
// // //             webAudioPlayer.loop = false;
// // //             webAudioPlayer.loopStart = 0;
// // //             webAudioPlayer.loopEnd = 0;
// // //             webAudioPlayer.stop();
// // //             isPlaying = false;
// // //             webAudioPlayer = null;
// // //             return;

// // //         }

// // //         if (webAudioPlayer) {
// // //             seekingOrPausing = true; // Set flag BEFORE stopping
// // //             // webAudioPlayer.stop();
// // //             whenPlayerWasPaused = whenPlayerWasPaused + audioCtx.currentTime - whenPlayerWasStarted; // Formula
// // //             console.log({ whenPlayerWasPaused });

// // //             // Calculate and accumulate the elapsed time
// // //             pausedAt += audioCtx.currentTime - whenPlayerWasStarted;
// // //             // console.log({ pausedAt }); // ...
// // //             remainingTime = currentAudioFile.duration - pausedAt;
// // //             console.log({ remainingTime });
// // //             // remainingTimeDisplay.textContent = remainingTime.toFixed(2); // this is called inside the rAF //

// // //             // console.log('Calculated pausedAt time:', pausedAt.toFixed(2)); // ... 

// // //             // isPlaying = false;
// // //             webAudioPlayer.stop();
// // //             isPlaying = false;
// // //             webAudioPlayer = null;
// // //             // clearInterval(testIntervalID);
// // //             // UI: Update button icon to 'Play' here
// // //             // Stop the rAF loop when paused
// // //             // if (updatePlayheadID) {
// // //             //     // updatePlayheadID = cancelAnimationFrame(updatePlayhead); // this works the same as running the rAF //
// // //             //     // updatePlayheadID = null;
// // //             // }

// // //             return;

// // //         }
// // //         // isPlaying = false;
// // //         // // UI: Update button icon to 'Play' here
// // //         // // Stop the rAF loop when paused
// // //         // if (updateDisplayInterval) {
// // //         //     cancelAnimationFrame(updateDisplayInterval); // Use cancelAnimationFrame
// // //         //     updateDisplayInterval = null;
// // //         // }
// // //         // return;
// // //     }

// // //     // --- START/RESUME Logic ---
// // //     console.log('You Pressed PLAY');
// // //     if (loopIsOn) {
// // //         console.log('Player started while loop was active');
// // //         console.log('STARTING FROM SONG TIME: ', whenPlayerWasPaused);
// // //         // console.log('Song Time: ', songTime);
// // //         whenPlayerWasStarted = audioCtx.currentTime;
// // //         console.log('Calculated time in song to start: ', whenPlayerWasPaused + audioCtx.currentTime - whenPlayerWasStarted);
// // //         console.log({ whenPlayerWasStarted });

// // //         // Create a fresh source node
// // //         // webAudioPlayer = null;
// // //         createWebAudioPlayer(currentAudioFile);
// // //         webAudioPlayer.loop = true;
// // //         webAudioPlayer.loopStart = currentLoopStartTime;
// // //         webAudioPlayer.loopEnd = currentLoopEndTime;

// // //         // const offset = pausedAt;
// // //         // const offset = whenPlayerWasPaused; // ...
// // //         play(0, whenPlayerWasPaused); // Start the new node with the correct offset
// // //     } else {
// // //         // console.log('STARTING/RESUMING from offset:', pausedAt.toFixed(2)); // ...
// // //     console.log('STARTING FROM SONG TIME: ', whenPlayerWasPaused);
// // //     // console.log('Song Time: ', songTime);
// // //     whenPlayerWasStarted = audioCtx.currentTime;
// // //     console.log('Calculated time in song to start: ', whenPlayerWasPaused + audioCtx.currentTime - whenPlayerWasStarted);
// // //     console.log({ whenPlayerWasStarted });

// // //     // Create a fresh source node
// // //     webAudioPlayer = null;
// // //     createWebAudioPlayer(currentAudioFile);

// // //     // const offset = pausedAt;
// // //     // const offset = whenPlayerWasPaused; // ...
// // //     play(0, whenPlayerWasPaused); // Start the new node with the correct offset
// // //     }

// // //     // Record the start time reference point immediately after calling play()
// // //     // startTime = audioCtx.currentTime - offset; // AI Code or Custom Code test... // ... //

// // //     // console.log('Segment start time reference point:', startTime.toFixed(2));

// // //     // console.log('LOG: New segment start reference time (context.currentTime):', whenPlayerWasStarted.toFixed(2)); // ...
// // //     // console.log('LOG: Starting with offset:', offset.toFixed(2)); // ...
// // //     console.log('STARTING ON CONTEXT TIME: ', audioCtx.currentTime);
// // //     isPlaying = true;
// // //     console.log('Song Time: ', songTime);
// // //     // testIntervalID = setInterval(countSongTime, 1000);

// // //     // Start the rAF loop when starting/resuming
// // //     if (!updatePlayheadID) {
// // //         // Use requestAnimationFrame to start the loop
// // //         // updateDisplayInterval = requestAnimationFrame(updatePlayhead);
// // //         updatePlayheadID = requestAnimationFrame(updatePlayhead); // ... turn on again ... //
// // //     }
// // //     // UI: Update button icon to 'Pause' here
// // //     updatePlayheadID = requestAnimationFrame(updatePlayhead); // ... turn on again ... // ...
// // // }

// // function doTheLoop(timeInSong) {
// //     if (!currentAudioFile) {
// //         console.log('No Audio Buffer');
// //         return;
// //     }

// //     const seekTime = timeInSong;

// //     if (seekTime >= currentAudioFile.duration) {
// //         return;
// //     }
// //     console.log(`Seeking to: ${seekTime.toFixed(2)}s`);
// //     playhead.style.transform = `translateX(${seekTime * pixelsPerSecond}px)`;
// //     playhead.setAttribute('data-songtime', seekTime.toFixed(2));

// //     // 3. Stop the current playback if running
// //     if (isPlaying && webAudioPlayer) {
// //         // Set the flag *before* stopping so onended doesn't reset pausedAt
// //         seekingOrPausing = true;
// //         webAudioPlayer.stop(); // commenting for test only ... bring back later //
// //         webAudioPlayer = null;
// //         // createWebAudioPlayer(currentAudioFile); // ... //
// //         // webAudioPlayer.loop = true;
// //         // webAudioPlayer.loopStart = currentLoopStartTime;
// //         // webAudioPlayer.loopEnd = currentLoopEndTime;
// //         // webAudioPlayer.start(0, currentLoopStartTime);
// //         // updatePlayheadID = requestAnimationFrame(updatePlayhead); // ... //

// //         // 4. Update our tracking variables to the new seek position
// //         pausedAt = seekTime;
// //         whenPlayerWasPaused = seekTime;
// //         isPlaying = false; // Set to false so the next block of code in handleClick runs

// //         playhead.setAttribute('data-songtime', seekTime.toFixed(2));
// //     }

// // }

// loop.addEventListener('dblclick', function (e) {
//     console.log('--- Loop Element Double-Clicked ---');
//     e.stopPropagation();
//     this.classList.toggle('active');

//     if (this.classList.contains('active')) {
//         // start loop //
//         loopOverlay = document.createElement('div');
//         loopOverlay.className = 'loop-overlay';
//         loopOverlay.style.left = loop.offsetLeft + 'px';
//         loopOverlay.style.width = loop.clientWidth + 'px';
//         waveform.appendChild(loopOverlay);

//     } else {
//         loopOverlay.remove();
//         loopOverlay = null;
//         if (!webAudioPlayer) return;

//         const loopStart = webAudioPlayer.loopStart;
//         const loopDuration = webAudioPlayer.loopEnd - loopStart;
//         const timeWithinLoop = (audioCtx.currentTime - playbackStartTime) % loopDuration;
//         const exitTime = loopStart + timeWithinLoop;

//         // play audio on exit time //
//     }
// });
