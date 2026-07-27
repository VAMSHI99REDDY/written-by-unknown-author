(function() {
    const canvas = document.getElementById("hero-seq-canvas");
    if (!canvas) return;

    const context = canvas.getContext("2d");

    // Dimensions can match the standard hero aspect ratio or native video resolution
    canvas.width = 1920;
    canvas.height = 1080;

    const frameCount = 98;
    const currentFrame = index => (
        `public/ezgif-frame-${(index + 1).toString().padStart(3, '0')}.jpg`
    );

    const images = [];
    const bookSeq = { frame: 0 };

    for (let i = 0; i < frameCount; i++) {
        const img = new Image();
        img.src = currentFrame(i);
        images.push(img);
    }

    images[0].onload = render;

    function render() {
        if(images[bookSeq.frame] && images[bookSeq.frame].complete) {
            context.clearRect(0, 0, canvas.width, canvas.height);
            // Draw image covering the canvas
            context.drawImage(images[bookSeq.frame], 0, 0, canvas.width, canvas.height);
        }
    }

    gsap.to(bookSeq, {
        frame: frameCount - 1,
        snap: "frame",
        ease: "none",
        scrollTrigger: {
            trigger: "#hero-wrapper",
            start: "top top",
            end: "bottom bottom",
            scrub: 0.5
        },
        onUpdate: render
    });
})();
