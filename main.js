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
    duration: 1.4,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
});
lenis.on('scroll', ScrollTrigger.update);

// Unified master frame loop
gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
    webgl.render();
});
gsap.ticker.lagSmoothing(0);

// 3. Scroll Trigger Animations
// Make the donut spin relative to the total page scroll progress
gsap.to(webgl.donut.rotation, {
    x: Math.PI * 4,
    y: Math.PI * 2,
    scrollTrigger: {
        trigger: 'body',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.5
    }
});

// Map individual sections to specific 3D transformations
const sections = document.querySelectorAll('.scene-section');
sections.forEach((section) => {
    const sceneType = section.dataset.scene;
    
    const tl = gsap.timeline({
        scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'top top',
            scrub: 1
        }
    });

    if (sceneType === 'transform') {
        // Move the donut left to make room for text on the right
        tl.to(webgl.donut.position, { x: -1.8, y: 0.5 }, 0);
    } 
    else if (sceneType === 'inspect') {
        // Move donut back to center and pull close to camera (zoom effect)
        tl.to(webgl.donut.position, { x: 0, z: 2 }, 0);
    }
});