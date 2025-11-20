const audioPlayerMachine = {
    states: {
        standBy: {
            on: {
                play: {
                    target: playing
                },
                loopOn: {
                    target: standBy
                },
                loopOff: {
                    target: standBy
                },
                pause: {
                    target: standBy
                },
                stop: {
                    target: standBy
                }
            }
        },
        playing: {
            on: {
                pause: {
                    target: paused
                },
                loopOn: {
                    target: looping,
                },
                loopOff: {
                    target: playing
                },
                play: {
                    target: playing
                },
                stop: {
                    target: standBy
                }
            }
        },
        paused: {
            on: {
                play: {
                    target: playing
                },
                loopOn: {
                    target: paused
                },
                loopOff: {
                    target: paused
                },
                pause: {
                    target: paused
                },
                stop: {
                    target: standBy
                }
            }
        },
        looping: {
            on: {
                play: {
                    target: looping
                },
                pause: {
                    target: paused
                },
                loopOn: {
                    target: looping
                },
                loopOff: {
                    target: playing
                },
                stop: {
                    target: standBy
                }
            }
        },
        ended: {
            on: {
                play: {
                    target: playing
                },
                pause: {
                    target: standBy
                },
                loopOn: {
                    target: standBy
                },
                loopOff: {
                    target: standBy
                },
                stop: {
                    target: standBy
                }
            }
        }
    }
};