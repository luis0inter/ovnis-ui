import { AlertCircle, CheckCircle2 } from "lucide-react";
interface CharacteristicsAlertProps {
    message: string;
    variant: 'success' | 'error';
}
export default function CharacteristicsAlert({message, variant}: CharacteristicsAlertProps){
    if (!message) return null;
    const isSuccess = variant === 'success';
    const className = isSuccess
        ? 'characteristic-success'
        : 'characteristic-error';
    const Icon = isSuccess ? CheckCircle2 : AlertCircle;
    const role = isSuccess ? 'status' : 'alert';
    return(
        <p className={className} role={role}>
            <Icon size={18} aria-hidden="true" />
                {message}
        </p>
    )
}