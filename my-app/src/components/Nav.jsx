"use client";
import React, {useState, useRef, useEffect} from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {gsap} from "gsap";

const navLinks=[
    {href: "/home", name: "Home", index: "01", images: ["/navAsset/img-1.jpg", "/navAsset/img-2.jpg", "/navAsset/img-3.jpg"]},
    {href: "/blog", name: "Blog", index: "02", images: ["/navAsset/img-4.jpg", "/navAsset/img-5.jpg", "/navAsset/img-6.jpg"]},
    {href: "/about", name: "About", index: "03", images: ["/navAsset/img-7.jpg", "/navAsset/img-8.jpg", "/navAsset/img-9.jpg"]},
    {href: "/services", name: "Services", index: "04", images: ["/navAsset/img-10.jpg", "/navAsset/img-11.jpg", "/navAsset/img-12.jpg"]},
    {href: "/portfolio", name: "Portfolio", index: "05", images: ["/navAsset/img-13.jpg", "/navAsset/img-14.jpg", "/navAsset/img-15.jpg"]},
    {href: "/contact", name: "Contact", index: "06", images: ["/navAsset/img-16.jpg", "/navAsset/img-17.jpg", "/navAsset/img-18.jpg"]},
];

const variantClasses=["varient-1", "varient-2", "varient-3"];
const variantColors={"varient-1": "#ffc640", "varient-2": "#d5d9d2", "varient-3": "#b0b3ad"};

const Nav=() =>
{
    const [isOpen, setIsOpen]=useState(false);
    const pathname=usePathname();
    const navRef=useRef(null);
    const foldersRef=useRef(null);
    const folderRefs=useRef([]);
    const wrapperRefs=useRef([]);
    const hamburgerRef=useRef(null);
    const isMountedRef=useRef(false);
    const prevPathname=useRef(pathname);

    useEffect(() =>
    {
        // Use requestAnimationFrame to delay initial setup after render
        const rafId=requestAnimationFrame(() =>
        {
            isMountedRef.current=true;

            // Set initial positions using refs
            const validWrappers=wrapperRefs.current.filter(Boolean);
            if (validWrappers.length>0)
            {
                gsap.set(gsap.utils.toArray(validWrappers), {y: 25});
            }

            // Set initial state for preview images using refs
            folderRefs.current.forEach((folder) =>
            {
                if (folder)
                {
                    const imgs=folder.querySelectorAll(".folder-preview-img");
                    if (imgs.length>0)
                    {
                        gsap.set(gsap.utils.toArray(imgs), {opacity: 0, visibility: "hidden", y: "0%"});
                    }
                }
            });
        });

        return () => cancelAnimationFrame(rafId);
    }, []);

    useEffect(() =>
    {
        // Skip first mount - only close menu on actual route changes
        if (prevPathname.current===pathname)
        {
            return;
        }
        prevPathname.current=pathname;

        // Close menu immediately on route change using RAF to avoid sync setState warning
        requestAnimationFrame(() =>
        {
            setIsOpen(false);
        });

        // Immediately apply closed state styles
        if (navRef.current)
        {
            gsap.set(navRef.current, {height: "60px"});
        }
        if (foldersRef.current)
        {
            gsap.set(foldersRef.current, {opacity: 0, visibility: "hidden"});
        }
        const hamburgerLines=hamburgerRef.current?.querySelectorAll(".hamburger-line");
        if (hamburgerLines)
        {
            const linesArray=gsap.utils.toArray(hamburgerLines);
            gsap.set(linesArray, {backgroundColor: "#fff"});
            gsap.set(linesArray[0], {rotate: 0, y: 0});
            gsap.set(linesArray[1], {opacity: 1});
            gsap.set(linesArray[2], {rotate: 0, y: 0});
        }
    }, [pathname]);

    useEffect(() =>
    {
        if (!isMountedRef.current) return;

        const hamburgerLines=hamburgerRef.current?.querySelectorAll(".hamburger-line");
        if (!hamburgerLines||hamburgerLines.length===0) return;

        const linesArray=gsap.utils.toArray(hamburgerLines);

        if (isOpen)
        {
            // Open nav animation
            gsap.to(navRef.current, {
                height: "100vh",
                duration: 0.6,
                ease: "power3.inOut",
            });
            gsap.to(foldersRef.current, {
                opacity: 1,
                visibility: "visible",
                duration: 0.4,
                delay: 0.2,
            });
            gsap.to(gsap.utils.toArray(hamburgerLines), {
                backgroundColor: "var(--fg)",
                duration: 0.3,
            });
            gsap.to(linesArray[0], {
                rotate: 45,
                y: 8,
                duration: 0.3,
            });
            gsap.to(linesArray[1], {
                opacity: 0,
                duration: 0.3,
            });
            gsap.to(linesArray[2], {
                rotate: -45,
                y: -8,
                duration: 0.3,
            });
        } else
        {
            // Close nav animation
            gsap.to(foldersRef.current, {
                opacity: 0,
                visibility: "hidden",
                duration: 0.3,
            });
            gsap.to(navRef.current, {
                height: "60px",
                duration: 0.5,
                ease: "power3.inOut",
                delay: 0.1,
            });
            gsap.to(gsap.utils.toArray(hamburgerLines), {
                backgroundColor: "#fff",
                duration: 0.3,
            });
            gsap.to(linesArray[0], {
                rotate: 0,
                y: 0,
                duration: 0.3,
            });
            gsap.to(linesArray[1], {
                opacity: 1,
                duration: 0.3,
            });
            gsap.to(linesArray[2], {
                rotate: 0,
                y: 0,
                duration: 0.3,
            });
            // Reset all folder states using refs
            folderRefs.current.forEach((folder) =>
            {
                if (folder)
                {
                    const imgs=folder.querySelectorAll(".folder-preview-img");
                    if (imgs.length>0)
                    {
                        gsap.set(gsap.utils.toArray(imgs), {opacity: 0, visibility: "hidden", y: "0%", rotation: 0});
                    }
                }
            });
            const validWrappers=wrapperRefs.current.filter(Boolean);
            if (validWrappers.length>0)
            {
                gsap.set(gsap.utils.toArray(validWrappers), {y: 25});
            }
        }
    }, [isOpen]);

    const handleFolderEnter=(folderIndex) =>
    {
        const folder=folderRefs.current[folderIndex];
        if (!folder) return;

        const previewImgs=folder.querySelectorAll(".folder-preview-img");
        if (!previewImgs||previewImgs.length===0) return;

        // Disable other folders
        folderRefs.current.forEach((f, i) =>
        {
            if (f&&i!==folderIndex)
            {
                f.classList.add("disabled");
                const otherImgs=f.querySelectorAll(".folder-preview-img");
                if (otherImgs&&otherImgs.length>0)
                {
                    const otherImgsArray=gsap.utils.toArray(otherImgs);
                    gsap.killTweensOf(otherImgsArray);
                    gsap.set(otherImgsArray, {y: "0%", rotation: 0, opacity: 0, visibility: "hidden"});
                }
            }
        });

        // Animate current folder
        const previewImgsArray=gsap.utils.toArray(previewImgs);
        gsap.killTweensOf(previewImgsArray);

        if (wrapperRefs.current[folderIndex])
        {
            gsap.to(wrapperRefs.current[folderIndex], {
                y: 0,
                duration: 0.3,
                ease: "back.out(1.7)",
                overwrite: true,
            });
        }

        previewImgsArray.forEach((img, index) =>
        {
            let rotation;
            if (index===0)
            {
                rotation=gsap.utils.random(-20, -10);
            } else if (index===1)
            {
                rotation=gsap.utils.random(-10, 10);
            } else
            {
                rotation=gsap.utils.random(10, 20);
            }
            gsap.to(img, {
                y: "-100%",
                rotation: rotation,
                opacity: 1,
                visibility: "visible",
                duration: 0.5,
                ease: "back.out(1.7)",
                delay: index*0.025,
                overwrite: true,
            });
        });
    };

    const handleFolderLeave=(folderIndex) =>
    {
        const folder=folderRefs.current[folderIndex];
        if (!folder) return;

        const previewImgs=folder.querySelectorAll(".folder-preview-img");
        if (!previewImgs||previewImgs.length===0) return;

        const imgsArray=gsap.utils.toArray(previewImgs);

        // Re-enable all folders
        folderRefs.current.forEach((f) =>
        {
            f?.classList.remove("disabled");
        });

        if (wrapperRefs.current[folderIndex])
        {
            gsap.to(wrapperRefs.current[folderIndex], {
                y: 25,
                duration: 0.3,
                ease: "back.out(1.7)",
                overwrite: true,
            });
        }

        imgsArray.forEach((img, index) =>
        {
            gsap.to(img, {
                y: "0%",
                rotation: 0,
                opacity: 0,
                visibility: "hidden",
                duration: 0.25,
                ease: "power2.out",
                delay: index*0.05,
                overwrite: true,
            });
        });
    };

    const handleLinkClick=() =>
    {
        setIsOpen(false);
    };

    // Split navLinks into rows (2 items per row)
    const rows=[];
    for (let i=0;i<navLinks.length;i+=2)
    {
        rows.push(navLinks.slice(i, i+2));
    }

    return (
        <nav ref={navRef} className="main-nav">
            <div className="nav-header">
                <div className="nav-logo">
                    <Link href="/">MyApp</Link>
                </div>
                <button
                    ref={hamburgerRef}
                    className="hamburger"
                    onClick={() => setIsOpen(!isOpen)}
                    aria-label="Toggle menu"
                >
                    <span className="hamburger-line"></span>
                    <span className="hamburger-line"></span>
                    <span className="hamburger-line"></span>
                </button>
            </div>

            <div ref={foldersRef} className="folders">
                {rows.map((row, rowIndex) => (
                    <div className="row" key={rowIndex}>
                        {row.map((link, linkIndex) =>
                        {
                            const globalIndex=rowIndex*2+linkIndex;
                            const variantClass=variantClasses[globalIndex%3];
                            const bgColor=variantColors[variantClass];
                            return (
                                <Link
                                    href={link.href}
                                    key={link.href}
                                    className={`folder ${variantClass}`}
                                    ref={(el) => (folderRefs.current[globalIndex]=el)}
                                    onMouseEnter={() => handleFolderEnter(globalIndex)}
                                    onMouseLeave={() => handleFolderLeave(globalIndex)}
                                    onClick={handleLinkClick}
                                >
                                    <div className="folder-preview">
                                        {link.images.map((img, imgIndex) => (
                                            <div className="folder-preview-img" key={imgIndex}>
                                                <img src={img} alt="" />
                                            </div>
                                        ))}
                                    </div>
                                    <div
                                        className="folder-wrapper"
                                        style={{backgroundColor: bgColor}}
                                        ref={(el) => (wrapperRefs.current[globalIndex]=el)}
                                    >
                                        <div className="folder-index" style={{backgroundColor: bgColor}}>
                                            <p>{link.index}</p>
                                        </div>
                                        <div className="folder-name" style={{backgroundColor: bgColor}}>
                                            <h1>{link.name}</h1>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                ))}
            </div>
        </nav>
    );
};

export default Nav;