// Визначає сегмент, у якому лежить адреса (macOS / Mach-O), назвами секцій ELF з курсу.
// __TEXT,__text -> Text; __TEXT,__cstring/__const, __DATA_CONST -> ReadOnly Data;
// __DATA,__data -> Data; __DATA,__bss/__common -> BSS; зона malloc -> Heap; поруч зі стеком main -> Stack.
#pragma once
#include <cstdint>
#include <mach-o/getsect.h>
#include <mach-o/ldsyms.h>
#include <malloc/malloc.h>
#include <mach/mach.h>
#include <mach/mach_vm.h>
inline const void* where_stack_ref = nullptr;
inline bool where_in(const void* p, const char* seg, const char* sect) {
    unsigned long size = 0;
    auto* base = getsectiondata(&_mh_execute_header, seg, sect, &size);
    auto a = reinterpret_cast<std::uintptr_t>(p);
    auto b = reinterpret_cast<std::uintptr_t>(base);
    return base && a >= b && a < b + size;
}
// Адреса всередині регіону, який виділив malloc (зокрема не початок блоку: &p->field).
inline bool where_heap(const void* p) {
    if (malloc_zone_from_ptr(p)) return true;
    mach_vm_address_t addr = reinterpret_cast<mach_vm_address_t>(p);
    mach_vm_size_t size = 0;
    natural_t depth = 1;
    vm_region_submap_info_data_64_t info;
    mach_msg_type_number_t cnt = VM_REGION_SUBMAP_INFO_COUNT_64;
    if (mach_vm_region_recurse(mach_task_self(), &addr, &size, &depth, reinterpret_cast<vm_region_recurse_info_t>(&info), &cnt) != KERN_SUCCESS) return false;
    if (addr > reinterpret_cast<mach_vm_address_t>(p)) return false;
    unsigned t = info.user_tag;
    return t == VM_MEMORY_MALLOC || t == VM_MEMORY_MALLOC_SMALL || t == VM_MEMORY_MALLOC_LARGE || t == VM_MEMORY_MALLOC_HUGE || t == VM_MEMORY_MALLOC_TINY || t == VM_MEMORY_MALLOC_NANO || t == VM_MEMORY_MALLOC_MEDIUM;
}
inline const char* where(const void* p) {
    if (where_in(p, "__TEXT", "__text")) return "Text";
    if (where_in(p, "__TEXT", "__cstring") || where_in(p, "__TEXT", "__const") || where_in(p, "__DATA_CONST", "__const")) return "ReadOnly Data";
    if (where_in(p, "__DATA", "__data")) return "Data";
    if (where_in(p, "__DATA", "__bss") || where_in(p, "__DATA", "__common")) return "BSS";
    if (where_heap(p)) return "Heap";
    auto a = reinterpret_cast<std::intptr_t>(p);
    auto s = reinterpret_cast<std::intptr_t>(where_stack_ref);
    if (s && a > s - (1 << 20) && a < s + (1 << 20)) return "Stack";
    return "?";
}
