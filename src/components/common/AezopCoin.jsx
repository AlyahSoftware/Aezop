import React from 'react';

/**
 * Keyframes for the coin animation are defined outside the component.
 * This string will be injected into a <style> tag.
 * The animation makes the coins drop from above, bounce slightly, and settle.
 */
const animationKeyframes = `
  @keyframes drop-and-settle {
    0% {
      transform: translateY(-120px) rotateZ(20deg);
      opacity: 0;
    }
    60% {
      transform: translateY(5px) rotateZ(-5deg);
      opacity: 1;
    }
    100% {
      transform: translateY(0) rotateZ(0);
      opacity: 1;
    }
  }
`;

/**
 * AezopCoin Component
 * Renders a stack of animated coins.
 *
 * @param {object} props - The component props.
 * @param {number} [props.size=24] - The base diameter of a single coin in pixels.
 * @param {number} [props.count=3] - The number of coins to display in the stack.
 */
const AezopCoin = ({ size = 24, count = 3 }) => {
  // Calculate the horizontal offset for each coin to create a stack effect
  const staggerOffset = size / 2.5;
  // Calculate the total width required for the container
  const containerWidth = size + staggerOffset * (count - 1);

  const containerStyle = {
    width: `${containerWidth}px`,
    height: `${size}px`,
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  };

  return (
    <>
      {/* Inject the keyframe animations into the document's head */}
      <style>{animationKeyframes}</style>

      <div style={containerStyle}>
        {/* Create an array of a specific length and map over it to render each coin */}
        {Array.from({ length: count }).map((_, index) => {
          
          // Base style for each coin
          const coinStyle = {
            width: `${size}px`,
            height: `${size}px`,
            borderRadius: '50%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            position: 'absolute',
            left: `${index * staggerOffset}px`,
            // Gradient and shadows create a realistic 3D gold coin effect
            background: 'radial-gradient(circle at 30% 30%, #FFD700, #DAA520, #8B4513)',
            boxShadow: '0 5px 10px rgba(0,0,0,0.25), inset 0 2px 3px rgba(255,255,255,0.2), inset 0 -2px 3px rgba(0,0,0,0.4)',
            border: `2px solid #C9A832`, // Use a pixel-based border for better scaling
            // Apply the animation with a staggered delay for each coin
            animation: `drop-and-settle 0.6s cubic-bezier(0.64, -0.25, 0.27, 1.55) forwards`,
            animationDelay: `${index * 0.1}s`,
            opacity: 0, // Start as invisible, animation will make it visible
          };

          // Style for the embossed "A" text
          const embossedTextStyle = {
            fontFamily: "'Times New Roman', serif",
            fontWeight: 'bold',
            fontSize: `${size * 0.2}px`, // Text size is relative to the coin size
            color: 'rgba(0,0,0,0.3)',
            textShadow: '1px 1px 1px rgba(255,255,255,0.15)',
            transform: 'scaleY(0.9)',
          };

          return (
            <div key={index} style={coinStyle}>
              <span style={embossedTextStyle}>Azop</span>
            </div>
          );
        })}
      </div>
    </>
  );
};

export default AezopCoin;