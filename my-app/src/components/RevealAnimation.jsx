"use client"
import React, {useRef, useEffect} from 'react'

const defaultConfig={
    symbols: ["★", "☆", "✪", "✯", "O", "◎", "●", "■", "◆", "▲", "#", "@", "$", "%", "&", "*", "`", "~"],
    blockSize: 25,
    detectionRadius: 25,
    clusterSize: 7,
    blockLifeTime: 150,
    emptyRatio: 0.3,
    scrambleRatio: 0.25,
    scrambleInterval: 150,
};

function getRandomSymbol(symbols)
{
    return symbols[Math.floor(Math.random()*symbols.length)];
}

export const RevealAnimation=({children, className="", config: userConfig={}}) =>
{
    const containerRef=useRef(null)
    const blocksRef=useRef([])
    const mouseRef=useRef({x: 0, y: 0, isHovering: false})

    const config={...defaultConfig, ...userConfig}

    useEffect(() =>
    {
        const element=containerRef.current
        if (!element) return

        // Create grid overlay
        const gridOverlay=document.createElement("div")
        gridOverlay.className="grid-overlay"

        const width=element.offsetWidth
        const height=element.offsetHeight
        const cols=Math.ceil(width/config.blockSize)
        const rows=Math.ceil(height/config.blockSize)
        const blocks=[]

        for (let r=0;r<rows;r++)
        {
            for (let c=0;c<cols;c++)
            {
                const block=document.createElement("div")
                block.className="grid-block"
                const isEmpty=Math.random()<config.emptyRatio
                block.textContent=isEmpty? "":getRandomSymbol(config.symbols)

                block.style.width=`${config.blockSize}px`
                block.style.height=`${config.blockSize}px`
                block.style.left=`${c*config.blockSize}px`
                block.style.top=`${r*config.blockSize}px`
                gridOverlay.appendChild(block)

                blocks.push({
                    element: block,
                    x: c*config.blockSize+config.blockSize/2,
                    y: r*config.blockSize+config.blockSize/2,
                    gridX: c,
                    gridY: r,
                    isEmpty: isEmpty,
                    highlightEndTime: 0,
                    shouldScramble: !isEmpty&&Math.random()<config.scrambleRatio,
                    scrambleInterval: null
                })
            }
        }

        element.appendChild(gridOverlay)
        blocksRef.current=blocks

        function activateBlocks()
        {
            if (!mouseRef.current.isHovering) return

            const {x: mouseX, y: mouseY}=mouseRef.current
            let closestBlock=null
            let closestDistance=Infinity

            for (const block of blocks)
            {
                const dx=block.x-mouseX
                const dy=block.y-mouseY
                const distance=Math.sqrt(dx*dx+dy*dy)
                if (distance<closestDistance)
                {
                    closestDistance=distance
                    closestBlock=block
                }
            }

            if (!closestBlock||closestDistance>config.detectionRadius) return

            const currentTime=Date.now()
            closestBlock.element.classList.add("active")
            closestBlock.highlightEndTime=currentTime+config.blockLifeTime

            if (closestBlock.shouldScramble&&!closestBlock.scrambleInterval)
            {
                closestBlock.scrambleInterval=setInterval(() =>
                {
                    closestBlock.element.textContent=getRandomSymbol(config.symbols)
                }, config.scrambleInterval)
            }

            const clusterCount=Math.floor(Math.random()*config.clusterSize)+1
            let currentBlock=closestBlock
            const activeBlocks=[currentBlock]

            for (let i=0;i<clusterCount;i++)
            {
                const neighbors=blocks.filter(neighbour =>
                {
                    if (activeBlocks.includes(neighbour)) return false
                    const dx=Math.abs(neighbour.gridX-currentBlock.gridX)
                    const dy=Math.abs(neighbour.gridY-currentBlock.gridY)
                    return dx<=1&&dy<=1
                })

                if (neighbors.length===0) break

                const randomNeighbor=neighbors[Math.floor(Math.random()*neighbors.length)]
                randomNeighbor.element.classList.add("active")
                randomNeighbor.highlightEndTime=currentTime+config.blockLifeTime+(i*50)

                if (randomNeighbor.shouldScramble&&!randomNeighbor.scrambleInterval)
                {
                    randomNeighbor.scrambleInterval=setInterval(() =>
                    {
                        randomNeighbor.element.textContent=getRandomSymbol(config.symbols)
                    }, config.scrambleInterval)
                }

                activeBlocks.push(randomNeighbor)
                currentBlock=randomNeighbor
            }
        }

        const handleMouseMove=(e) =>
        {
            const rect=element.getBoundingClientRect()
            mouseRef.current.x=e.clientX-rect.left
            mouseRef.current.y=e.clientY-rect.top
            activateBlocks()
        }

        const handleMouseEnter=() =>
        {
            mouseRef.current.isHovering=true
        }

        const handleMouseLeave=() =>
        {
            mouseRef.current.isHovering=false
        }

        element.addEventListener("mousemove", handleMouseMove)
        element.addEventListener("mouseenter", handleMouseEnter)
        element.addEventListener("mouseleave", handleMouseLeave)

        const activateInterval=setInterval(activateBlocks, 50)

        let animationId
        function updateHighlights()
        {
            const currentTime=Date.now()
            blocks.forEach(block =>
            {
                if (block.highlightEndTime>0&&currentTime>block.highlightEndTime)
                {
                    block.element.classList.remove("active")
                    block.highlightEndTime=0
                    if (block.scrambleInterval)
                    {
                        clearInterval(block.scrambleInterval)
                        block.scrambleInterval=null
                        if (!block.isEmpty)
                        {
                            block.element.textContent=getRandomSymbol(config.symbols)
                        }
                    }
                }
            })
            animationId=requestAnimationFrame(updateHighlights)
        }
        updateHighlights()

        // Cleanup
        return () =>
        {
            element.removeEventListener("mousemove", handleMouseMove)
            element.removeEventListener("mouseenter", handleMouseEnter)
            element.removeEventListener("mouseleave", handleMouseLeave)
            clearInterval(activateInterval)
            cancelAnimationFrame(animationId)
            blocks.forEach(block =>
            {
                if (block.scrambleInterval) clearInterval(block.scrambleInterval)
            })
            if (gridOverlay.parentNode) gridOverlay.remove()
        }
    }, [config.blockLifeTime, config.blockSize, config.clusterSize, config.detectionRadius, config.emptyRatio, config.scrambleInterval, config.scrambleRatio, config.symbols])

    return (
        <div ref={containerRef} className={`reveal-animation-container ${className}`}>
            {children}
        </div>
    )
}
