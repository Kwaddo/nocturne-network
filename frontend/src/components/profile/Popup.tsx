// import { FC, MouseEvent } from "react";
// import { AnimatePresence, motion, Variants } from "framer-motion";

// interface CreatePostPopupProps {
//   isOpen: boolean;
//   onClose: () => void;
// }

// const backdropVariants: Variants = {
//   hidden: { opacity: 0 },
//   visible: {
//     opacity: 1,
//     transition: {
//       duration: 0.3,
//       ease: [0.25, 0.1, 0.25, 1],
//     },
//   },
//   exit: {
//     opacity: 0,
//     transition: {
//       duration: 0.2,
//       ease: [0.4, 0, 1, 1],
//     },
//   },
// };

// const popupVariants: Variants = {
//   hidden: {
//     opacity: 0,
//     scale: 0.8,
//     y: 20,
//   },
//   visible: {
//     opacity: 1,
//     scale: 1,
//     y: 0,
//     transition: {
//       duration: 0.3,
//       ease: [0.25, 0.1, 0.25, 1],
//     },
//   },
//   exit: {
//     opacity: 0,
//     scale: 0.8,
//     y: -20,
//     transition: {
//       duration: 0.2,
//       ease: [0.4, 0, 1, 1],
//     },
//   },
// };

// const FollowingListPopup: FC<CreatePostPopupProps> = ({
//   isOpen,
//   onClose,
// }) => {

//   const handleBackdropClick = (e: MouseEvent<HTMLDivElement>) => {
//     if (e.target === e.currentTarget) {
//       onClose();
//     }
//   };

//   return (
//     <AnimatePresence>
//       {isOpen && (
//         <motion.div
//           className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50"
//           onClick={handleBackdropClick}
//           variants={backdropVariants}
//           initial="hidden"
//           animate="visible"
//           exit="exit"
//           style={{
//             backgroundColor: "rgba(0, 0, 0, 0.2)",
//           }}
//         >
//           <motion.div
//             className="bg-[#2F2F2F] w-96 p-6 rounded-lg shadow-lg"
//             variants={popupVariants}
//             initial="hidden"
//             animate="visible"
//             exit="exit"
//           >
//             <h2 className="text-3xl font-bold mb-4 text-white text-center">
//               Create a Post
//             </h2>
//           </motion.div>
//         </motion.div>
//       )}
//     </AnimatePresence>
//   );
// };

// export default CreatePostPopup;
