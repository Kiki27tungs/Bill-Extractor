import React from 'react';
// FIX: Replaced non-existent Part1Icon, Part2Icon, and Part3Icon with FileIcon.
import { LogoIcon, FileIcon, HeaderIcon } from './Icons';

interface SidebarProps {
    activeSection: string;
    onNavClick: (id: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeSection, onNavClick }) => {
    
    const navItems = [
        { id: 'header', label: 'Header', Icon: HeaderIcon },
        // FIX: Used FileIcon as the icon for these navigation items.
        { id: 'part-1', label: 'Part I - Summary', Icon: FileIcon },
        { id: 'part-2', label: 'Part II - Valuation', Icon: FileIcon },
        { id: 'part-3', label: 'Part III - Duties', Icon: FileIcon },
    ];

    return (
        <aside className="w-64 bg-slate-800 text-slate-300 flex-col hidden md:flex shrink-0">
            <div className="flex items-center justify-center h-20 border-b border-slate-700 shrink-0">
                <LogoIcon className="h-8 w-8 text-indigo-400" />
                <span className="ml-3 text-xl font-bold text-slate-100">BOE Extractor</span>
            </div>
            <nav className="flex-1 px-4 py-4 space-y-2">
                {navItems.map(({ id, label, Icon }) => {
                    const isActive = activeSection === id;
                    return (
                        <button
                            key={id}
                            onClick={() => onNavClick(id)}
                            className={`w-full flex items-center px-3 py-3 rounded-md text-sm font-medium transition-colors duration-200 text-left ${
                                isActive 
                                ? 'bg-slate-700 text-white' 
                                : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
                            }`}
                        >
                            <Icon className={`h-6 w-6 mr-3 shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                            <span>{label}</span>
                        </button>
                    )
                })}
            </nav>
            <div className="px-4 pb-4 shrink-0">
                <p className="text-xs text-slate-500">&copy; 2024 AI Powered Extraction</p>
            </div>
        </aside>
    );
};