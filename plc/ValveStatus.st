(* Educational diagnostic only. No equipment commands or safety functions. *)
FUNCTION ValveStatus : INT
VAR_INPUT
    InputsValid : BOOL;
    OpenFb      : BOOL;
    ClosedFb    : BOOL;
END_VAR

IF NOT InputsValid THEN
    ValveStatus := 0;   (* Input quality bad *)
ELSIF OpenFb AND ClosedFb THEN
    ValveStatus := 1;   (* Conflicting feedback *)
ELSIF ClosedFb THEN
    ValveStatus := 2;   (* Closed limit only *)
ELSIF OpenFb THEN
    ValveStatus := 4;   (* Open limit only *)
ELSE
    ValveStatus := 3;   (* Neither limit *)
END_IF;
END_FUNCTION
