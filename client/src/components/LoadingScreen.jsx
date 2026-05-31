import { motion } from 'framer-motion';

export default function LoadingScreen() {
    return (
        <div className="fixed inset-0 bg-dark-950 flex items-center justify-center z-50">
            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center"
            >
                <div className="relative w-20 h-20 mx-auto mb-6">
                    <motion.div
                        className="absolute inset-0 rounded-full border-4 border-primary-500/20"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    />
                    <motion.div
                        className="absolute inset-1 rounded-full border-4 border-t-primary-500 border-r-transparent border-b-transparent border-l-transparent"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    />
                    <motion.div
                        className="absolute inset-3 rounded-full border-4 border-t-transparent border-r-purple-500 border-b-transparent border-l-transparent"
                        animate={{ rotate: -360 }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                    />
                </div>
                <h2 className="text-xl font-semibold gradient-text">Loading...</h2>
                <p className="text-dark-400 mt-2 text-sm">Smart Air Quality System</p>
            </motion.div>
        </div>
    );
}
