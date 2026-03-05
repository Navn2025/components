import React from 'react'
import Image from 'next/image'
import {RevealAnimation} from '@/components/RevealAnimation'

const page=() =>
{
    return (
        <div className='container'>
            <div className='content content-blog'>
                <h1 className='text-blog'>About</h1>

                <RevealAnimation className="w-[700px] h-[500px]">
                    <Image src="/img1.jpg" alt="About Image" fill />
                </RevealAnimation>

            </div>

        </div>
    )
}

export default page