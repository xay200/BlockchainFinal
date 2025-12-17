// 'use client'
// import { client } from "@/app/client"
// import { getContract, prepareContractCall, toWei } from "thirdweb" 
// import { CROWDFUNDING_FACTORY } from "@/app/constants/contracts"
// import { sepolia } from "thirdweb/chains"
// import { useActiveAccount, useReadContract, useSendTransaction } from "thirdweb/react" 
// import CampaignCard from "@/components/CampaignCard"
// import { useState } from "react"

// export default function DashboardPage() {
//     const account = useActiveAccount();
//     const [isModalOpen, setIsModalOpen] = useState(false)

//     const contract = getContract({
//         client: client,
//         chain: sepolia,
//         address: CROWDFUNDING_FACTORY,
//     })

//     const { data, isPending, refetch } = useReadContract({
//         contract: contract,
//         method: "function getUserCampaigns(address _user) view returns ((address campaignAddress, address owner, string name, uint256 creationTime)[])",
//         params: [account?.address as string]
//     });

//     return (
//         <div className="mx-auto max-w-7xl px-4 mt-16 sm:px-6 lg:px-8">
//             <div className="flex flex-row justify-between items-center mb-8">
//                 <p className="text-4xl font-semibold">Dashboard</p>
//                 <button
//                     className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition"
//                     onClick={() => setIsModalOpen(true)}
//                 >Create Campaign</button>
//             </div>
//             <p className="text-2xl font-semibold mb-4">My Campaigns:</p>
//             <div className="grid grid-cols-3 gap-4">
//                 {!isPending && data && (
//                     data.length > 0 ? (
//                         data.map((campaign, index) => (
//                             <CampaignCard
//                                 key={index}
//                                 campaignAddress={campaign.campaignAddress}
//                             />
//                         ))
//                     ) : (
//                         <p>No campaign found</p>
//                     )
//                 )}
//             </div>
//             {isModalOpen && (
//                 <CreateCampaignModal
//                     setIsModalOpen={setIsModalOpen}
//                     refetch={refetch}
//                 />
//             )}
//         </div>
//     )
// }

// type CreateCampaignModalProps = {
//     setIsModalOpen: (value: boolean) => void;
//     refetch: () => void
// };

// const CreateCampaignModal = ({ setIsModalOpen, refetch }: CreateCampaignModalProps) => {
//     const { mutate: sendTransaction, isPending } = useSendTransaction();

//     const [campaignName, setCampaignName] = useState<string>("");
//     const [campaignDescription, setCampaignDescription] = useState<string>("");
//     const [campaignGoal, setCampaignGoal] = useState<number>(1);
    
//     const [campaignDeadline, setCampaignDeadline] = useState<number>(1);

//     const handleCreateCampaign = async () => {
//         try {
//             const factoryContract = getContract({
//                 client: client,
//                 chain: sepolia,
//                 address: CROWDFUNDING_FACTORY,
//             });

//             const transaction = prepareContractCall({
//                 contract: factoryContract,
//                 method: "function createCampaign(string _name, string _description, uint256 _goal, uint256 _duration)",
//                 params: [
//                     campaignName,
//                     campaignDescription,
//                     toWei(campaignGoal.toString()), 
//                     BigInt(campaignDeadline)      
//                 ]
//             });

//             sendTransaction(transaction, {
//                 onSuccess: () => {
//                     alert("Campaign created successfully!");
//                     setIsModalOpen(false);
//                     refetch();
//                 },
//                 onError: (error) => {
//                     console.error(error);
//                     alert("Failed to create campaign");
//                 }
//             });

//         } catch (error) {
//             console.error("Error:", error);
//         }
//     };

//     const handleCampaignGoal = (value: number) => {
//         if (value < 0) setCampaignGoal(0.01);
//         else setCampaignGoal(value);
//     }
    
//     const handleCampaignDeadline = (value: number) => {
//         if (value < 1) setCampaignDeadline(1);
//         else setCampaignDeadline(value);
//     }

//     return (
//         <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center backdrop-blur-md z-50">
//             <div className="w-1/2 bg-slate-100 p-6 rounded-md shadow-lg">
//                 <div className="flex justify-between items-center mb-4">
//                     <p className="text-lg font-semibold">Create a Campaign</p>
//                     <button
//                         className="text-sm px-4 py-2 bg-slate-600 text-white rounded-md hover:bg-slate-700"
//                         onClick={() => setIsModalOpen(false)}
//                     >Close</button>
//                 </div>
                
//                 <div className="flex flex-col gap-4">
//                     <div>
//                         <label className="font-medium mb-1 block">Campaign Name:</label>
//                         <input
//                             type="text"
//                             value={campaignName}
//                             onChange={(e) => setCampaignName(e.target.value)}
//                             placeholder="Campaign Name"
//                             className="w-full px-4 py-2 bg-white border border-slate-300 rounded-md focus:outline-blue-500"
//                         />
//                     </div>

//                     <div>
//                         <label className="font-medium mb-1 block">Campaign Description:</label>
//                         <textarea
//                             value={campaignDescription}
//                             onChange={(e) => setCampaignDescription(e.target.value)}
//                             placeholder="Campaign Description"
//                             className="w-full px-4 py-2 bg-white border border-slate-300 rounded-md h-24 resize-none focus:outline-blue-500"
//                         ></textarea>
//                     </div>

//                     <div className="flex flex-row gap-4">
//                         <div className="flex-1">
//                             <label className="font-medium mb-1 block">Goal (ETH):</label>
//                             <input
//                                 type="number"
//                                 step="0.01" 
//                                 value={campaignGoal}
//                                 onChange={(e) => handleCampaignGoal(parseFloat(e.target.value))}
//                                 className="w-full px-4 py-2 bg-white border border-slate-300 rounded-md focus:outline-blue-500"
//                             />
//                         </div>

//                         <div className="flex-1">
//                             <label className="font-medium mb-1 block">Duration (Days):</label>
//                             <input
//                                 type="number"
//                                 min="1"
//                                 value={campaignDeadline}
//                                 onChange={(e) => handleCampaignDeadline(parseInt(e.target.value))}
//                                 className="w-full px-4 py-2 bg-white border border-slate-300 rounded-md focus:outline-blue-500"
//                             />
//                         </div>
//                     </div>

//                     <button
//                         className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition"
//                         onClick={handleCreateCampaign}
//                         disabled={isPending}
//                     >
//                         {isPending ? "Creating..." : "Create Campaign"}
//                     </button>
//                 </div>
//             </div>
//         </div>
//     )
// };


'use client'
import { client } from "@/app/client"
import { getContract, prepareContractCall, toWei } from "thirdweb" 
import { CROWDFUNDING_FACTORY } from "@/app/constants/contracts"
import { sepolia } from "thirdweb/chains"
import { useActiveAccount, useReadContract, useSendTransaction } from "thirdweb/react" 
import CampaignCard from "@/components/CampaignCard"
import { useState, useMemo } from "react" // 1. Import useMemo

export default function DashboardPage() {
    const account = useActiveAccount();
    const [isModalOpen, setIsModalOpen] = useState(false)

    const contract = getContract({
        client: client,
        chain: sepolia,
        address: CROWDFUNDING_FACTORY,
    })

    const { data, isPending, refetch } = useReadContract({
        contract: contract,
        method: "function getUserCampaigns(address _user) view returns ((address campaignAddress, address owner, string name, uint256 creationTime)[])",
        params: [account?.address as string]
    });

    // 2. [MỚI] Logic sắp xếp: Mới nhất (creationTime lớn nhất) lên đầu
    const sortedCampaigns = useMemo(() => {
        if (!data) return [];
        // Tạo bản sao mảng ([...data]) để tránh lỗi mutate state
        return [...data].sort((a, b) => {
            // b - a = Giảm dần (Mới nhất trước)
            return Number(b.creationTime) - Number(a.creationTime);
        });
    }, [data]);

    return (
        <div className="mx-auto max-w-7xl px-4 mt-16 sm:px-6 lg:px-8">
            <div className="flex flex-row justify-between items-center mb-8">
                <p className="text-4xl font-semibold">Dashboard</p>
                <button
                    className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition"
                    onClick={() => setIsModalOpen(true)}
                >Create Campaign</button>
            </div>
            <p className="text-2xl font-semibold mb-4">My Campaigns:</p>
            <div className="grid grid-cols-3 gap-4">
                {/* 3. [MỚI] Sử dụng sortedCampaigns thay vì data */}
                {!isPending && sortedCampaigns && (
                    sortedCampaigns.length > 0 ? (
                        sortedCampaigns.map((campaign, index) => (
                            <CampaignCard
                                key={index}
                                campaignAddress={campaign.campaignAddress}
                            />
                        ))
                    ) : (
                        <p>No campaign found</p>
                    )
                )}
            </div>
            {isModalOpen && (
                <CreateCampaignModal
                    setIsModalOpen={setIsModalOpen}
                    refetch={refetch}
                />
            )}
        </div>
    )
}

type CreateCampaignModalProps = {
    setIsModalOpen: (value: boolean) => void;
    refetch: () => void
};

const CreateCampaignModal = ({ setIsModalOpen, refetch }: CreateCampaignModalProps) => {
    const { mutate: sendTransaction, isPending } = useSendTransaction();

    const [campaignName, setCampaignName] = useState<string>("");
    const [campaignDescription, setCampaignDescription] = useState<string>("");
    const [campaignGoal, setCampaignGoal] = useState<number>(1);
    
    const [campaignDeadline, setCampaignDeadline] = useState<number>(1);

    const handleCreateCampaign = async () => {
        try {
            const factoryContract = getContract({
                client: client,
                chain: sepolia,
                address: CROWDFUNDING_FACTORY,
            });

            const transaction = prepareContractCall({
                contract: factoryContract,
                method: "function createCampaign(string _name, string _description, uint256 _goal, uint256 _duration)",
                params: [
                    campaignName,
                    campaignDescription,
                    toWei(campaignGoal.toString()), 
                    BigInt(campaignDeadline)      
                ]
            });

            sendTransaction(transaction, {
                onSuccess: () => {
                    alert("Campaign created successfully!");
                    setIsModalOpen(false);
                    // Gọi refetch nhiều lần để đảm bảo cập nhật khi RPC lag
                    refetch();
                    setTimeout(() => refetch(), 2000);
                },
                onError: (error) => {
                    console.error(error);
                    alert("Failed to create campaign");
                }
            });

        } catch (error) {
            console.error("Error:", error);
        }
    };

    const handleCampaignGoal = (value: number) => {
        if (value < 0) setCampaignGoal(0.01);
        else setCampaignGoal(value);
    }
    
    const handleCampaignDeadline = (value: number) => {
        if (value < 1) setCampaignDeadline(1);
        else setCampaignDeadline(value);
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center backdrop-blur-md z-50">
            <div className="w-1/2 bg-slate-100 p-6 rounded-md shadow-lg">
                <div className="flex justify-between items-center mb-4">
                    <p className="text-lg font-semibold">Create a Campaign</p>
                    <button
                        className="text-sm px-4 py-2 bg-slate-600 text-white rounded-md hover:bg-slate-700"
                        onClick={() => setIsModalOpen(false)}
                    >Close</button>
                </div>
                
                <div className="flex flex-col gap-4">
                    <div>
                        <label className="font-medium mb-1 block">Campaign Name:</label>
                        <input
                            type="text"
                            value={campaignName}
                            onChange={(e) => setCampaignName(e.target.value)}
                            placeholder="Campaign Name"
                            className="w-full px-4 py-2 bg-white border border-slate-300 rounded-md focus:outline-blue-500"
                        />
                    </div>

                    <div>
                        <label className="font-medium mb-1 block">Campaign Description:</label>
                        <textarea
                            value={campaignDescription}
                            onChange={(e) => setCampaignDescription(e.target.value)}
                            placeholder="Campaign Description"
                            className="w-full px-4 py-2 bg-white border border-slate-300 rounded-md h-24 resize-none focus:outline-blue-500"
                        ></textarea>
                    </div>

                    <div className="flex flex-row gap-4">
                        <div className="flex-1">
                            <label className="font-medium mb-1 block">Goal (ETH):</label>
                            <input
                                type="number"
                                step="0.01" 
                                value={campaignGoal}
                                onChange={(e) => handleCampaignGoal(parseFloat(e.target.value))}
                                className="w-full px-4 py-2 bg-white border border-slate-300 rounded-md focus:outline-blue-500"
                            />
                        </div>

                        <div className="flex-1">
                            <label className="font-medium mb-1 block">Duration (Days):</label>
                            <input
                                type="number"
                                min="1"
                                value={campaignDeadline}
                                onChange={(e) => handleCampaignDeadline(parseInt(e.target.value))}
                                className="w-full px-4 py-2 bg-white border border-slate-300 rounded-md focus:outline-blue-500"
                            />
                        </div>
                    </div>

                    <button
                        className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition"
                        onClick={handleCreateCampaign}
                        disabled={isPending}
                    >
                        {isPending ? "Creating..." : "Create Campaign"}
                    </button>
                </div>
            </div>
        </div>
    )
};