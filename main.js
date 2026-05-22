import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WebGL } from './src/WebGL.js';

gsap.registerPlugin(ScrollTrigger);

// 1. Fire up our 3D engine from our separated file
const canvas = document.querySelector('canvas.webgl');
const webgl = new WebGL(canvas);

// 2. Initialize Smooth Scrolling
const lenis = new Lenis({
    duration: 1.5,
    // math to exponential decay curve
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
});
// GSAP ScrollTrigger needs to know exactly where the page is in order to animate the donut accurately. 
// Because Lenis is constantly shifting the page position smoothly in the background, 
// this line tells GSAP: "Hey, every single time Lenis moves the page even by a pixel, 
// immediately recalculate all ScrollTrigger animations.
lenis.on('scroll', ScrollTrigger.update);

// Unified master frame loop -> critical piece of performance optimization
// Browsers update the screen roughly 60 to 120 times per second using a mechanism called requestAnimationFrame
// GSAP ticker (builtin master clock) that hooks into this refresh rate.
// forces lenis and three.js into one unified loop managed by GSAP
gsap.ticker.add((time) => {
    // Request Animation Frame -> tells lenis where the page should be in this exact frame
    // gsap is in seconds, lenis expects ms
    lenis.raf(time * 1000);
    // render right after lenis knows page position
    webgl.render();
});


// log smoothing -> computer suddenly lags (e.g. heavy application) -> GSAP will slow its own internal clock to prevent this lag
// Setting it to 0 turns this feature off, no matter what the CPU is doing
gsap.ticker.lagSmoothing(0);

// 3. Scroll Trigger Animations
// Make the donut spin relative to the total page scroll progress
gsap.to(webgl.donut.rotation, {
    x: Math.PI,
    y: Math.PI * 2,
    scrollTrigger: {
        trigger: 'body',
        // This is based on the browser screen -> so basically from the top to the bottom
        start: 'top top',
        end: 'bottom bottom',
        // links to animation playback to scrollbar track, at 50% of page scroll -> Three.js object spins 50% of target rotation
        // 1.5 second smoothing catchup delay, so when the mouse steps instantly, it glides for a soft soft over the next 1.5 seconds
        // physics of the Lenis smooth scroll perfectly 
        scrub: 1.5
    }
});

// Map individual sections to specific 3D transformations
const sections = document.querySelectorAll('.scene-section');
sections.forEach((section) => {
    const sceneType = section.dataset.scene;
    
    const tl = gsap.timeline({
        scrollTrigger: {
            trigger: section,    // 1. Watch THIS specific section element
            start: 'top bottom', // 2. Start when its top edge enters the bottom of the section
            end: 'top top',      // 3. End when its top edge reaches the top of the section
            scrub: 1.5           // 4. Follow the scrollbar smoothly
        }
    });


    if (sceneType === 'transform') {
        // Move the donut left to make room for text on the right
        tl.to(webgl.donut.position, { x: -0.5, y: 0.3 }, 0);
    } 
    else if (sceneType === 'inspect') {
        // Move donut back to center and pull close to camera (zoom effect)
        tl.to(webgl.donut.position, { x: 0, z: 2 }, 0);
        // In GSAP, timelines normally run animations in sequential order (Animation B waits for Animation A to finish). 
        // The 0 is a position parameter. 
        // It tells GSAP: "Force this animation to start at exactly 0 seconds into the timeline." By forcing every transition inside this block to start at 0, you guarantee that all 3D properties (like moving X, Y, and Z axes simultaneously) animate in absolute unison the absolute millisecond the section begins passing across the screen.
    }
});