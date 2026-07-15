export default function JobCard({ title, match, tags }) {
    return (
        <div className="bg-white p-5 rounded-2xl shadow hover:shadow-lg transition">

            <div className="flex justify-between items-center">
                <h3 className="font-semibold">{title}</h3>
                <span className="text-green-600 font-bold text-sm">
                    {match} Match
                </span>
            </div>

            <div className="flex gap-2 mt-3 flex-wrap">
                {tags?.map((tag) => (
                    <span
                        key={tag}
                        className="text-xs bg-gray-100 px-2 py-1 rounded"
                    >
                        {tag}
                    </span>
                ))}
            </div>

            <button className="mt-4 w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition">
                Apply Now
            </button>
        </div>
    );
}