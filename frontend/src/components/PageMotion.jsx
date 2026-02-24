import { motion } from "framer-motion";

const variants = {
  initial: { opacity: 0, y: 18, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -12, scale: 0.98 },
};

const transition = {
  duration: 0.4,
  ease: [0.22, 1, 0.36, 1],
};

const PageMotion = ({ children, className = "" }) => {
  return (
    <motion.div
      className={`page-motion ${className}`.trim()}
      variants={variants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={transition}
    >
      {children}
    </motion.div>
  );
};

export default PageMotion;
