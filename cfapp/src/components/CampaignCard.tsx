import { getContract, prepareContractCall, toEther } from "thirdweb";
import { client } from "@/app/client";
import { sepolia } from "thirdweb/chains";
import {
    useReadContract,
    useActiveAccount,
    useSendTransaction,
} from "thirdweb/react";
import Link from "next/link";

type CampaignCardProps = {
    campaignAddress: string;
};

export default function CampaignCard({ campaignAddress }: CampaignCardProps) {
    const account = useActiveAccount();
    const { mutate: sendTransaction, isPending: isTransacting } =
        useSendTransaction();

    const contract = getContract({
        client: client,
        chain: sepolia,
        address: campaignAddress,
    });

    const { data: campaignName } = useReadContract({
        contract,
        method: "function name() view returns (string)",
    });
    const { data: campaignDescription } = useReadContract({
        contract,
        method: "function description() view returns (string)",
    });
    const { data: goal } = useReadContract({
        contract,
        method: "function goal() view returns (uint256)",
    });
    const { data: balance, isPending: isPendingBalance } = useReadContract({
        contract,
        method: "function getContractBalance() view returns (uint256)",
    });
    const { data: owner } = useReadContract({
        contract,
        method: "function owner() view returns (address)",
    });

    const { data: status } = useReadContract({
        contract,
        method: "function getCampaignStatus() view returns (uint8)",
        params: [],
    });

    const { data: myContribution } = useReadContract({
        contract,
        method: "function backers(address) view returns (uint256)",
        params: [account?.address || "0x0000000000000000000000000000000000000000"],
    });

    const balanceInEth = balance ? toEther(balance) : "0";
    const goalInEth = goal ? toEther(goal) : "0";
    const myContributionEth = myContribution ? toEther(myContribution) : "0";

    let balancePercentage = 0;
    if (goalInEth && parseFloat(goalInEth) > 0) {
        balancePercentage =
            (parseFloat(balanceInEth) / parseFloat(goalInEth)) * 100;
    }
    if (balancePercentage >= 100) balancePercentage = 100;

    const getStatusBadge = (status: number | undefined) => {
        switch (status) {
            case 0:
                return (
                    <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded border border-blue-400">
                        Active
                    </span>
                );
            case 1:
                return (
                    <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded border border-green-400">
                        Successful
                    </span>
                );
            case 2:
                return (
                    <span className="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded border border-red-400">
                        Failed
                    </span>
                );
            default:
                return (
                    <span className="bg-gray-100 text-gray-800 text-xs font-medium px-2.5 py-0.5 rounded border border-gray-400">
                        Loading...
                    </span>
                );
        }
    };

    const handleWithdraw = () => {
        const transaction = prepareContractCall({
            contract,
            method: "function withdraw()",
        });
        sendTransaction(transaction, {
            onSuccess: () => alert("Withdraw successful!"),
            onError: (err) => alert("Error: " + err.message),
        });
    };

    const handleRefund = () => {
        const transaction = prepareContractCall({
            contract,
            method: "function refund()",
        });
        sendTransaction(transaction, {
            onSuccess: () => alert("Refund successful! Check your wallet."),
            onError: (err) => alert("Error: " + err.message),
        });
    };

    return (
        <div className="flex flex-col justify-between max-w-sm p-6 bg-white border border-slate-200 rounded-lg shadow relative h-full">
            <div className="flex justify-between items-start mb-3">
                {getStatusBadge(status)}
                <span className="text-xs font-semibold text-gray-500">
                    {balancePercentage.toFixed(0)}% Funded
                </span>
            </div>

            <div className="mb-4">
                {!isPendingBalance && (
                    <div className="mb-4">
                        <div className="relative w-full h-4 bg-gray-200 rounded-full dark:bg-gray-700">
                            <div
                                className={`h-4 rounded-full ${status === 1 ? "bg-green-500" : status === 2 ? "bg-red-500" : "bg-blue-600"}`}
                                style={{ width: `${balancePercentage}%` }}
                            ></div>
                        </div>
                        <div className="flex justify-between mt-1">
                            <p className="text-xs text-gray-500 font-bold">
                                Raised: {balanceInEth} ETH
                            </p>
                            <p className="text-xs text-gray-500">Goal: {goalInEth} ETH</p>
                        </div>
                    </div>
                )}

                <h5 className="mb-2 text-2xl font-bold tracking-tight text-gray-900 line-clamp-1">
                    {campaignName}
                </h5>
                <p className="mb-3 font-normal text-gray-700 line-clamp-2">
                    {campaignDescription}
                </p>
            </div>

            {status === 2 && myContribution && myContribution > 0 && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md animate-pulse">
                    <p className="text-xs text-red-700 mb-2 font-medium">
                        Campaigm fialed. Your donate {myContributionEth} ETH.
                    </p>
                    <button
                        onClick={handleRefund}
                        disabled={isTransacting}
                        className="w-full text-xs bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none disabled:opacity-50"
                    >
                        {isTransacting ? "Loading..." : "Refund"}
                    </button>
                </div>
            )}

            <div className="flex flex-col gap-2 mt-auto">
                <Link href={`/campaign/${campaignAddress}`} passHref={true}>
                    <button className="w-full inline-flex items-center justify-center px-3 py-2 text-sm font-medium text-center text-white bg-blue-700 rounded-lg hover:bg-blue-800">
                        View Details
                        <svg
                            className="rtl:rotate-180 w-3.5 h-3.5 ms-2"
                            aria-hidden="true"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 14 10"
                        >
                            <path
                                stroke="currentColor"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M1 5h12m0 0L9 1m4 4L9 9"
                            />
                        </svg>
                    </button>
                </Link>

                {account?.address === owner && status === 1 && (
                    <button
                        onClick={handleWithdraw}
                        disabled={isTransacting}
                        className="w-full inline-flex items-center justify-center px-3 py-2 text-sm font-medium text-center text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50"
                    >
                        {isTransacting ? "Withdrawing..." : "Withdraw Funds"}
                    </button>
                )}
            </div>
        </div>
    );
}
