import React from 'react';
import { CheckCircle2, Briefcase, Gift, Code } from 'lucide-react';
import { motion } from 'framer-motion';

export default function JobDescription({ description, parsedData }) {
    const [isExpanded, setIsExpanded] = React.useState(false);

    if (!parsedData) return null;

    const { requirements, responsibilities, benefits, technologies, salary } = parsedData;

    const hasContent = requirements.length > 0 || responsibilities.length > 0 || benefits.length > 0;

    return (
        <motion.div
            initial={{ height: isExpanded ? 'auto' : 0 }}
            animate={{ height: isExpanded ? 'auto' : 0 }}
            className="overflow-hidden"
        >
            {/* Technologies */}
            {technologies.length > 0 && (
                <div className="mb-6">
                    <div className="flex items-center gap-2 mb-3">
                        <Code className="w-4 h-4 text-indigo-600" />
                        <h4 className="font-semibold text-sm text-slate-900">Tech Stack</h4>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {technologies.map((tech, idx) => (
                            <span
                                key={idx}
                                className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-medium rounded-full border border-indigo-100"
                            >
                                {tech}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Salary */}
            {salary && (
                <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                    <p className="text-emerald-900 font-semibold flex items-center gap-2">
                        <span className="text-2xl">💰</span>
                        {salary}
                    </p>
                </div>
            )}

            {/* Responsibilities */}
            {responsibilities.length > 0 && (
                <Section
                    icon={<Briefcase className="w-4 h-4" />}
                    title="Responsibilities"
                    items={responsibilities}
                    color="blue"
                />
            )}

            {/* Requirements */}
            {requirements.length > 0 && (
                <Section
                    icon={<CheckCircle2 className="w-4 h-4" />}
                    title="Requirements"
                    items={requirements}
                    color="purple"
                />
            )}

            {/* Benefits */}
            {benefits.length > 0 && (
                <Section
                    icon={<Gift className="w-4 h-4" />}
                    title="Benefits & Perks"
                    items={benefits}
                    color="emerald"
                />
            )}

            {/* Raw text fallback if no structured data */}
            {!hasContent && parsedData.rawText && (
                <div className="prose prose-sm max-w-none text-slate-600">
                    <p className="whitespace-pre-line">{parsedData.rawText}</p>
                </div>
            )}
        </motion.div>
    );
}

function Section({ icon, title, items, color }) {
    const colorClasses = {
        blue: 'text-blue-600',
        purple: 'text-purple-600',
        emerald: 'text-emerald-600',
    };

    return (
        <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
                <div className={colorClasses[color]}>{icon}</div>
                <h4 className="font-semibold text-sm text-slate-900">{title}</h4>
            </div>
            <ul className="space-y-2">
                {items.slice(0, 5).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                        <span className={`mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0 bg-${color}-500`}></span>
                        <span>{item}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
