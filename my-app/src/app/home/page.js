"use client"
import React, {useRef, useEffect, useState} from 'react'
import {ReactLenis} from 'lenis'
import Image from 'next/image'
import {gsap} from 'gsap'
import {Flip} from 'gsap/Flip'
import {SplitText} from 'gsap/SplitText'
const Page=() =>
{
    const heroRef=useRef(null);
    const counterRef1=useRef(null);
    const counterRef2=useRef(null);
    const counterRef3=useRef(null);
    const hasAnimatedRef=useRef(false);

    gsap.registerPlugin(Flip, SplitText);

    const setupTextSplitting=() =>
    {
        const scope=heroRef.current;
        if (!scope) return;

        const textElements=scope.querySelectorAll('h1, h2, p, a');
        textElements.forEach((element) =>
        {
            SplitText.create(element, {
                type: "lines",
                linesClass: "line",
            });
        });

        const lines=scope.querySelectorAll('.line');
        lines.forEach((line) =>
        {
            const textContent=line.textContent;
            line.innerHTML=`<span>${textContent}</span>`;
        });
    }
    const createCounterDigits=() =>
    {
        const counter1=document.querySelector('.counter-1');
        const counter2=document.querySelector('.counter-2');
        const counter3=document.querySelector('.counter-3');
        const num0=document.createElement('div');
        num0.className='num';
        num0.textContent='0';
        counter1.appendChild(num0);
        const num1=document.createElement('div');
        num1.className='num num1offset1';
        num1.textContent='1';
        counter1.appendChild(num1);

        for (let i=0;i<=10;i++)
        {
            const numDiv=document.createElement('div');
            numDiv.className=i===1? 'num num1offset2':'num';
            numDiv.textContent=i===10? '0':i;
            counter2.appendChild(numDiv);
        }
        for (let i=0;i<30;i++)
        {
            const numDiv=document.createElement('div');
            numDiv.className='num';
            const displayNum=i%10;
            numDiv.textContent=displayNum;
            counter3.appendChild(numDiv);
        }
        const finalDiv=document.createElement('div');
        finalDiv.className='num';
        finalDiv.textContent='0';
        counter3.appendChild(finalDiv);


    }
    const animateCounter=(counter, duration, delay=0) =>
    {
        const nums=counter.querySelectorAll(".num");
        if (nums.length===0) return;
        const totalHeight=nums[0].clientHeight;
        console.log(totalHeight);
        const totalDistance=(nums.length-1)*totalHeight;
        gsap.to(counter, {
            y: -totalDistance,
            duration: duration,
            ease: "power2.inOut",
            delay: delay,
        });
    }
    function animateImages()
    {
        const imgContainers=document.querySelectorAll('.images-container .img');

        // Get initial state of all image containers
        imgContainers.forEach((container) =>
        {
            container.classList.remove('animate-out');
        });
        const state=Flip.getState(imgContainers);

        // Apply end state - move to counter position
        imgContainers.forEach((container) =>
        {
            container.classList.add('animate-out');
        });

        const mainTl=gsap.timeline();

        // Animate containers to new position (images stay visible after animation)
        mainTl.add(Flip.from(state, {
            duration: 1,
            ease: "power3.inOut",
            stagger: 0.05
        }));

        // Add scale animation to each image
        imgContainers.forEach((container, index) =>
        {
            const img=container.querySelector('img');
            if (img)
            {
                const scaleTl=gsap.timeline();
                scaleTl.to(img, {
                    scale: 1.5,
                    duration: 0.4,
                    ease: "power3.in",
                }, 0).to(img, {
                    scale: 1,
                    duration: 0.4,
                    ease: "power3.out",
                }, 0.4);
                mainTl.add(scaleTl, index*0.05);
            }
        });

        return mainTl;
    }
    // animateImages();



    useEffect(() =>
    {
        // Check if animation has already played this session
        const alreadyAnimated=sessionStorage.getItem('homeAnimationPlayed');

        if (alreadyAnimated)
        {
            // Setup text splitting first so spans exist
            setupTextSplitting();

            // Skip animation - show final state immediately
            hasAnimatedRef.current=true;
            gsap.set('.hero-bg', {scaleY: 1});
            gsap.set('.images-container .img', {scale: 1, opacity: 1});
            gsap.set(".header, .site-info", {opacity: 1});
            gsap.set(".line span", {y: 0});
            gsap.set(".site-info-copy p", {y: 0, opacity: 1});
            gsap.set(".site-info .divider", {scaleX: 1});
            gsap.set(".counter", {display: 'none'});

            // Set images to final animated-out position
            const imgContainers=document.querySelectorAll('.images-container .img');
            imgContainers.forEach((container) =>
            {
                container.classList.add('animate-out');
            });

            return;
        }

        // Mark animation as played
        sessionStorage.setItem('homeAnimationPlayed', 'true');
        hasAnimatedRef.current=true;

        setupTextSplitting();
        createCounterDigits();
        animateCounter(counterRef3.current, 2.5);
        animateCounter(counterRef2.current, 3);
        animateCounter(counterRef1.current, 2, 1.5);

        const tl=gsap.timeline();

        gsap.set('.images-container .img', {scale: 0, opacity: 0});

        // Start counter animations



        tl.to('.hero-bg', {
            scaleY: 1,
            duration: 3,
            ease: "power2.inOut",
        }, 0);
        tl.to('.images-container .img', {
            scale: 1,
            opacity: 1,
            duration: 1,
            stagger: 0.1,
            ease: "power3.out",
        }, 0);

        // Fade counter AFTER counting is complete
        tl.to(".counter", {

            duration: 1,
            ease: "power3.out",
            onStart: () =>
            {
                animateImages();
            }
        }, 3)
        tl.to(".header, .site-info", {
            opacity: 1,
            duration: 0.5,
            ease: "power2.out",
        }, '-=0.2');
        tl.to(".line span", {
            y: 0,
            stagger: 0.05,
            duration: 0.5,
            ease: "power2.out",
        }, '<')
        tl.to(".site-info-copy p", {
            y: 0,
            opacity: 1,
            duration: 0.5,
            ease: "power2.out",
        }, '-=0.3');
        tl.to(".site-info .divider", {
            scaleX: 1,
            duration: 0.5,
            ease: "power2.out",
        }, '-=0.5');

        // Cleanup function to prevent duplicate digits on re-render
        return () =>
        {
            tl.kill();
            if (counterRef1.current) counterRef1.current.innerHTML='';
            if (counterRef2.current) counterRef2.current.innerHTML='';
            if (counterRef3.current) counterRef3.current.innerHTML='';
        };
    }, [])



    return (
        <section className='hero' ref={heroRef}>
            <div className='hero-bg'>


            </div>
            <div className='counter'>
                <div ref={counterRef1} className='counter-1 digit'></div>
                <div ref={counterRef2} className='counter-2 digit'></div>
                <div ref={counterRef3} className='counter-3 digit'></div>
            </div>
            <div className='images-container'>
                <div className='img'><Image src="/img1.jpg" alt="Hero Image" width={500} height={500} /></div>
                <div className='img'><Image src="/img2.jpg" alt="Hero Image" width={500} height={500} /></div>
                <div className='img'><Image src="/img3.jpg" alt="Hero Image" width={500} height={500} /></div>
                <div className='img'><Image src="/img4.jpg" alt="Hero Image" width={500} height={500} /></div>
                <div className='img'><Image src="/img5.png" alt="Hero Image" width={500} height={500} /></div>
                <div className='img'><Image src="/img6.png" alt="Hero Image" width={500} height={500} /></div>
                <div className='img'><Image src="/img7.jpg" alt="Hero Image" width={500} height={500} /></div>
                <div className='img'><Image src="/img8.jpg" alt="Hero Image" width={500} height={500} /></div>
                <div className='img'><Image src="/img9.jpg" alt="Hero Image" width={500} height={500} /></div>
                <div className='img'><Image src="/img10.jpg" alt="Hero Image" width={500} height={500} /></div>
                <div className='img'><Image src="/img11.jpg" alt="Hero Image" width={500} height={500} /></div>
                <div className='img'><Image src="/img12.png" alt="Hero Image" width={500} height={500} /></div>
                <div className='img'><Image src="/img13.jpg" alt="Hero Image" width={500} height={500} /></div>
                <div className='img'><Image src="/img14.jpg" alt="Hero Image" width={500} height={500} /></div>
            </div>
            <div className='header'>
                <h1 className='text-4xl'>Paisa Hi Paisa</h1>
                <p>Your Gateway to Financial Freedom</p>
            </div>
            <div className='site-info relative h-fit'>

                <h2>
                    A comprehensive platform dedicated to empowering you with the knowledge and tools needed to master personal finance, investment strategies, and wealth-building techniques.
                </h2>
                <div className='divider'>

                </div>
                <div className='site-info-copy'>
                    <p>At Paisa Hi Paisa, we believe that financial literacy is the key to unlocking a prosperous future. Our mission is to provide you with insightful articles, expert advice, and practical tips that cover a wide range of topics including budgeting, saving, investing, and retirement planning.</p>
                </div>
            </div>

        </section>
    )
}

export default Page